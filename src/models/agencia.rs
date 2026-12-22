use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::Oficina;

#[model(table = "agencias")]
pub struct Agencia {
    pub id: u64,
    pub codigo_agencia: String,
    pub nombre_agencia: String,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,

    #[has_many]
    pub oficinas: HasMany<Oficina>,
}

#[factory(Agencia)]
pub struct AgenciaFactory;

impl AgenciaFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Agencia> {
        let code = format!("AG-{:04}", fake.unique().number(100..=9999));
        create!(Agencia {
            codigo_agencia: code,
            nombre_agencia: format!("Agencia {}", fake.city()),
        })
    }
}
