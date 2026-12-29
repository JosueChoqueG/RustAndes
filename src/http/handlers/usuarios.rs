use std::collections::BTreeSet;

use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{ADMIN_ROLE_SLUG, Role, User, UserPolicy};

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct UsuarioFilters {
    pub search: Option<String>,
    pub role_id: Option<u64>,
}

impl UsuarioFilters {
    pub fn term(&self) -> Option<&str> {
        self.search.as_deref().map(str::trim).filter(|s| !s.is_empty())
    }
}

#[laravel::input]
#[validate(authenticated)]
pub struct StoreUsuario {
    #[validate(required, max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(User::email))]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: Password,
    #[serde(default)]
    #[validate(bail, max_items(50), each(exists(Role::id)))]
    pub role_ids: Vec<u64>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateUsuario {
    #[validate(required, max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(User::email, ignore = route))]
    pub email: String,
    #[validate(password, confirmed)]
    pub password: Option<Password>,
    #[serde(default)]
    #[validate(bail, max_items(50), each(exists(Role::id)))]
    pub role_ids: Vec<u64>,
}

pub async fn index(
    Authenticated(current): Authenticated<User>,
    Query(filters): Query<UsuarioFilters>,
) -> laravel::Result<Page> {
    current.authorize(UserPolicy::view_any, ()).await?;

    let mut query = User::query().with(User::roles).order_by(User::name);

    if let Some(term) = filters.term() {
        query = query.filter(User::name.contains(term) | User::email.contains(term));
    }

    if let Some(role_id) = filters.role_id {
        query = query.has_where(User::roles, Role::id.eq(role_id));
    }

    let usuarios = query.paginate(15).await?;
    let roles = Role::query().with(Role::permissions).order_by(Role::name).get().await?;

    Ok(inertia::render(
        "Security/Usuarios",
        props! { usuarios, roles, filters },
    ))
}

pub async fn store(
    Authenticated(current): Authenticated<User>,
    Valid(form): Valid<StoreUsuario>,
) -> laravel::Result<Redirect> {
    current.authorize(UserPolicy::create, ()).await?;
    authorize_role_changes(&current, None, &form.role_ids).await?;

    let user = create!(User {
        name: &form.name,
        email: &form.email,
        email_verified_at: laravel::now(),
        password: &form.password,
    })
    .await?;

    user.roles().sync(&form.role_ids).await?;
    inertia::flash("toast", "Usuario creado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(
    Authenticated(current): Authenticated<User>,
    mut user: User,
    Valid(form): Valid<UpdateUsuario>,
) -> laravel::Result<Redirect> {
    current.authorize(UserPolicy::update, &user).await?;

    if current.id == user.id
        && let Some(admin_role) = Role::query().filter(Role::slug.eq(ADMIN_ROLE_SLUG)).first().await?
        && current.is_system_admin().await?
        && !form.role_ids.contains(&admin_role.id)
    {
        inertia::flash(
            "error",
            "No puedes quitarte a ti mismo el rol Administrador TI mientras tienes sesión activa.",
        )?;
        return Ok(redirect!(index));
    }

    authorize_role_changes(&current, Some(&user), &form.role_ids).await?;

    match &form.password {
        Some(password) => {
            update!(user {
                name: &form.name,
                email: &form.email,
                password,
            })
            .await?;
        }
        None => {
            update!(user {
                name: &form.name,
                email: &form.email,
            })
            .await?;
        }
    }

    user.roles().sync(&form.role_ids).await?;
    inertia::flash("toast", "Usuario actualizado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(Authenticated(current): Authenticated<User>, user: User) -> laravel::Result<Redirect> {
    current.authorize(UserPolicy::delete, &user).await?;

    if current.id == user.id {
        inertia::flash(
            "error",
            "No puedes eliminar tu propia cuenta mientras tienes sesión activa.",
        )?;
        return Ok(redirect!(index));
    }

    user.delete().await?;
    inertia::flash("toast", "Usuario eliminado correctamente.")?;

    Ok(redirect!(index))
}

async fn authorize_role_changes(
    actor: &User,
    target: Option<&User>,
    requested_role_ids: &[u64],
) -> laravel::Result<()> {
    if actor.has_permission("roles.manage").await? {
        return Ok(());
    }

    let previous_ids: BTreeSet<u64> = match target {
        Some(target_user) => target_user
            .assigned_roles_with_permissions()
            .await?
            .into_iter()
            .map(|r| r.id)
            .collect(),
        None => BTreeSet::new(),
    };
    let next_ids: BTreeSet<u64> = requested_role_ids.iter().copied().collect();

    let changed_ids: Vec<u64> = previous_ids.symmetric_difference(&next_ids).copied().collect();
    if changed_ids.is_empty() {
        return Ok(());
    }

    let changed_roles = Role::query()
        .with(Role::permissions)
        .filter(Role::id.is_in(changed_ids))
        .get()
        .await?;

    let touches_privileged = changed_roles.iter().any(|r| {
        r.slug == ADMIN_ROLE_SLUG
            || r.permissions
                .iter()
                .any(|p| p.slug == "roles.manage" || p.slug == "users.manage")
    });

    if touches_privileged {
        laravel::abort!(
            403,
            "No tienes permisos para asignar o revocar roles administrativos o de seguridad."
        );
    }

    Ok(())
}
