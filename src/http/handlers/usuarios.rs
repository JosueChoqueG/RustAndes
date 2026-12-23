use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Role, User};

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

pub async fn index(_user: Authenticated<User>, Query(filters): Query<UsuarioFilters>) -> laravel::Result<Page> {
    let mut query = User::query().with(User::roles).order_by(User::name);

    if let Some(term) = filters.term() {
        query = query.filter(User::name.contains(term) | User::email.contains(term));
    }

    if let Some(role_id) = filters.role_id {
        query = query.has_where(User::roles, Role::id.eq(role_id));
    }

    let usuarios = query.paginate(15).await?;
    let roles = Role::query().order_by(Role::name).get().await?;

    Ok(inertia::render(
        "Security/Usuarios",
        props! { usuarios, roles, filters },
    ))
}

pub async fn store(Valid(form): Valid<StoreUsuario>) -> laravel::Result<Redirect> {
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

pub async fn update(mut user: User, Valid(form): Valid<UpdateUsuario>) -> laravel::Result<Redirect> {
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
