use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{ADMIN_ROLE_SLUG, Permission, Role, RolePolicy, User};

fn slugify(value: &str) -> String {
    let mut out = String::new();
    let mut last_dash = false;

    for ch in value.trim().chars() {
        let mapped = match ch {
            'á' | 'à' | 'ä' | 'â' | 'Á' | 'À' | 'Ä' | 'Â' => Some('a'),
            'é' | 'è' | 'ë' | 'ê' | 'É' | 'È' | 'Ë' | 'Ê' => Some('e'),
            'í' | 'ì' | 'ï' | 'î' | 'Í' | 'Ì' | 'Ï' | 'Î' => Some('i'),
            'ó' | 'ò' | 'ö' | 'ô' | 'Ó' | 'Ò' | 'Ö' | 'Ô' => Some('o'),
            'ú' | 'ù' | 'ü' | 'û' | 'Ú' | 'Ù' | 'Ü' | 'Û' => Some('u'),
            'ñ' | 'Ñ' => Some('n'),
            c if c.is_ascii_alphanumeric() => Some(c.to_ascii_lowercase()),
            _ => None,
        };

        if let Some(c) = mapped {
            out.push(c);
            last_dash = false;
        } else if !out.is_empty() && !last_dash {
            out.push('-');
            last_dash = true;
        }
    }

    out.trim_matches('-').to_string()
}

#[laravel::input]
#[validate(authenticated)]
pub struct StoreRole {
    #[validate(required, max_length(100))]
    pub name: String,
    #[validate(max_length(100), unique(Role::slug))]
    pub slug: Option<String>,
    #[validate(max_length(255))]
    pub description: Option<String>,
    #[serde(default)]
    #[validate(bail, max_items(100), each(exists(Permission::id)))]
    pub permission_ids: Vec<u64>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateRole {
    #[validate(required, max_length(100))]
    pub name: String,
    #[validate(max_length(100), unique(Role::slug, ignore = route))]
    pub slug: Option<String>,
    #[validate(max_length(255))]
    pub description: Option<String>,
    #[serde(default)]
    #[validate(bail, max_items(100), each(exists(Permission::id)))]
    pub permission_ids: Vec<u64>,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(RolePolicy::view_any, ()).await?;

    let roles = Role::query()
        .with(Role::permissions)
        .with_count(Role::users)
        .order_by(Role::id)
        .get()
        .await?;

    let permissions = Permission::query()
        .order_by(Permission::group_name)
        .order_by(Permission::id)
        .get()
        .await?;

    Ok(inertia::render("Security/Roles", props! { roles, permissions }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreRole>,
) -> laravel::Result<Redirect> {
    user.authorize(RolePolicy::create, ()).await?;

    let raw_slug = form
        .slug
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or(&form.name);
    let slug = slugify(raw_slug);

    if slug.is_empty() {
        inertia::flash("error", "El identificador (slug) del rol no es válido.")?;
        return Ok(redirect!(index));
    }

    if Role::query().filter(Role::slug.eq(&slug)).exists().await? {
        inertia::flash("error", "Ya existe un rol con ese identificador (slug).")?;
        return Ok(redirect!(index));
    }

    let role = create!(Role {
        name: &form.name,
        slug: &slug,
        description: form.description.as_deref(),
        is_system: false,
    })
    .await?;

    role.permissions().sync(&form.permission_ids).await?;
    inertia::flash("toast", "Rol creado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut role: Role,
    Valid(form): Valid<UpdateRole>,
) -> laravel::Result<Redirect> {
    user.authorize(RolePolicy::update, &role).await?;

    let next_slug = if role.is_system {
        role.slug.clone()
    } else {
        let raw = form
            .slug
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .unwrap_or(&form.name);
        let computed = slugify(raw);

        if computed.is_empty() {
            inertia::flash("error", "El identificador (slug) del rol no es válido.")?;
            return Ok(redirect!(index));
        }

        if computed != role.slug
            && Role::query()
                .filter(Role::slug.eq(&computed) & Role::id.ne(role.id))
                .exists()
                .await?
        {
            inertia::flash("error", "Ya existe otro rol con ese identificador (slug).")?;
            return Ok(redirect!(index));
        }

        computed
    };

    update!(role {
        name: &form.name,
        slug: &next_slug,
        description: form.description.as_deref(),
    })
    .await?;

    let mut permission_ids = form.permission_ids.clone();
    if role.slug == ADMIN_ROLE_SLUG {
        let essential = Permission::query()
            .filter(Permission::slug.is_in(["users.manage", "roles.manage"]))
            .get()
            .await?;
        for perm in essential {
            if !permission_ids.contains(&perm.id) {
                permission_ids.push(perm.id);
            }
        }
    }

    role.permissions().sync(&permission_ids).await?;
    inertia::flash("toast", "Rol actualizado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, role: Role) -> laravel::Result<Redirect> {
    user.authorize(RolePolicy::delete, &role).await?;

    if role.is_system {
        inertia::flash("error", "No se puede eliminar un rol del sistema.")?;
        return Ok(redirect!(index));
    }

    role.delete().await?;
    inertia::flash("toast", "Rol eliminado correctamente.")?;

    Ok(redirect!(index))
}
