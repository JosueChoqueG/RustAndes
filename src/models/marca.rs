use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::Modelo;

#[model(table = "marcas")]
pub struct Marca {
    pub id: u64,
    pub nombre_marca: String,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,

    #[has_many]
    pub modelos: HasMany<Modelo>,
}

#[factory(Marca)]
pub struct MarcaFactory;

impl MarcaFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Marca> {
        create!(Marca {
            nombre_marca: format!("MARCA-{}", fake.unique().number(1000..=999_999)),
        })
    }
}
