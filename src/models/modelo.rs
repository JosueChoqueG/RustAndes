use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::Marca;

#[model(table = "modelos")]
pub struct Modelo {
    pub id: u64,
    pub nombre_modelo: String,
    pub marca_id: u64,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,

    #[belongs_to]
    pub marca: BelongsTo<Marca>,
}

#[factory(Modelo)]
pub struct ModeloFactory;

impl ModeloFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Modelo> {
        create!(Modelo {
            nombre_modelo: format!("MODELO-{}", fake.unique().number(1000..=999_999)),
            marca: Marca::factory(),
        })
    }
}
