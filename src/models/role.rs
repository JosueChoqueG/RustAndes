use laravel::model::{BelongsToMany, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Permission, User};

#[model(table = "roles")]
pub struct Role {
    pub id: u64,
    pub name: String,
    pub slug: String,
    pub description: Option<String>,
    #[default]
    pub is_system: bool,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,

    #[belongs_to_many(
        table = "permission_role",
        foreign_join_key = "role_id",
        related_join_key = "permission_id"
    )]
    pub permissions: BelongsToMany<Permission>,
    #[belongs_to_many(table = "role_user", foreign_join_key = "role_id", related_join_key = "user_id")]
    pub users: BelongsToMany<User>,
}

#[factory(Role)]
pub struct RoleFactory;

impl RoleFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Role> {
        let num = fake.unique().number(100..=9999);
        create!(Role {
            name: format!("Rol {num}"),
            slug: format!("rol-{num}"),
            description: "Rol de prueba",
            is_system: false,
        })
    }
}
