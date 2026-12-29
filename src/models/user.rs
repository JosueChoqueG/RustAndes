use std::collections::BTreeSet;

use laravel::auth::{Access, Authenticatable, RememberToken, policy};
use laravel::hash::PasswordHash;
use laravel::model::{BelongsToMany, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{ADMIN_ROLE_SLUG, DEFAULT_PERMISSIONS, Role};

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: u64,
    pub name: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,

    #[belongs_to_many(table = "role_user", foreign_join_key = "user_id", related_join_key = "role_id")]
    pub roles: BelongsToMany<Role>,
}

impl User {
    pub async fn assigned_roles_with_permissions(&self) -> laravel::Result<Vec<Role>> {
        Role::query()
            .with(Role::permissions)
            .has_where(Role::users, User::id.eq(self.id))
            .order_by(Role::id)
            .get()
            .await
    }

    pub async fn is_system_admin(&self) -> laravel::Result<bool> {
        Role::query()
            .filter(Role::slug.eq(ADMIN_ROLE_SLUG))
            .has_where(Role::users, User::id.eq(self.id))
            .exists()
            .await
    }

    pub async fn permission_slugs(&self) -> laravel::Result<Vec<String>> {
        let roles = self.assigned_roles_with_permissions().await?;
        let mut slugs = BTreeSet::new();

        if roles.iter().any(|r| r.slug == ADMIN_ROLE_SLUG) {
            for (_, slug, _, _) in DEFAULT_PERMISSIONS {
                slugs.insert(slug.to_string());
            }
        }

        for role in &roles {
            for perm in &role.permissions {
                slugs.insert(perm.slug.clone());
            }
        }

        if slugs.contains("computadoras.manage") {
            slugs.insert("computadoras.view".to_string());
        }

        if slugs.contains("impresoras.manage") {
            slugs.insert("impresoras.view".to_string());
        }

        Ok(slugs.into_iter().collect())
    }

    pub async fn has_permission(&self, slug: &str) -> laravel::Result<bool> {
        let slugs = self.permission_slugs().await?;
        Ok(slugs.iter().any(|s| s == slug))
    }

    pub async fn has_any_permission(&self, wanted: &[&str]) -> laravel::Result<bool> {
        let slugs = self.permission_slugs().await?;
        Ok(wanted.iter().any(|w| slugs.iter().any(|s| s == w)))
    }

    pub async fn home_path(&self) -> laravel::Result<&'static str> {
        let perms = self.permission_slugs().await?;
        let has = |slug: &str| perms.iter().any(|s| s == slug);

        let path = if has("dashboard.view") {
            "/dashboard"
        } else if has("computadoras.view") {
            "/computadoras"
        } else if has("impresoras.view") {
            "/impresoras"
        } else if has("contabilletes.manage") {
            "/contabilletes"
        } else if has("mantenimientos.manage") {
            "/mantenimientos"
        } else if has("informes.manage") {
            "/informes-impresora"
        } else if has("internet.manage") {
            "/servicios-internet"
        } else if has("bitacora.view") {
            "/bitacora"
        } else if has("catalogs.manage") {
            "/agencias"
        } else if has("users.manage") {
            "/usuarios"
        } else if has("roles.manage") {
            "/roles"
        } else {
            "/profile"
        };

        Ok(path)
    }
}

pub struct UserPolicy;

#[policy]
impl UserPolicy {
    pub async fn view_any(user: &User) -> laravel::Result<bool> {
        user.has_permission("users.manage").await
    }

    pub async fn create(user: &User) -> laravel::Result<bool> {
        user.has_permission("users.manage").await
    }

    pub async fn update(actor: &User, target: &User) -> laravel::Result<Access> {
        if !actor.has_permission("users.manage").await? {
            return Ok(Access::deny("No tienes permisos para gestionar usuarios."));
        }

        if target.is_system_admin().await? && !actor.has_permission("roles.manage").await? {
            return Ok(Access::deny(
                "Solo un Administrador con gestión de roles puede modificar a un Administrador TI.",
            ));
        }

        Ok(Access::allow())
    }

    pub async fn delete(actor: &User, target: &User) -> laravel::Result<Access> {
        if !actor.has_permission("users.manage").await? {
            return Ok(Access::deny("No tienes permisos para eliminar usuarios."));
        }

        if target.is_system_admin().await? && !actor.has_permission("roles.manage").await? {
            return Ok(Access::deny(
                "Solo un Administrador con gestión de roles puede eliminar a un Administrador TI.",
            ));
        }

        Ok(Access::allow())
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            email_verified_at: laravel::now(),
            password: "password",
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }
}
