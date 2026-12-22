use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model(table = "tipoequipos")]
pub struct TipoEquipo {
    pub id: u64,
    pub nombre_tipo: String,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,
}

#[factory(TipoEquipo)]
pub struct TipoEquipoFactory;

impl TipoEquipoFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<TipoEquipo> {
        create!(TipoEquipo {
            nombre_tipo: format!("TIPO-{}", fake.unique().number(1000..=999_999)),
        })
    }
}
