use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Agencia, Computadora, Contabillete, Impresora, Responsable, ServicioInternet};

#[model(table = "oficinas")]
pub struct Oficina {
    pub id: u64,
    pub nombre_oficina: Option<String>,
    pub agencia_id: u64,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,

    #[belongs_to]
    pub agencia: BelongsTo<Agencia>,
    #[has_many]
    pub computadoras: HasMany<Computadora>,
    #[has_many]
    pub impresoras: HasMany<Impresora>,
    #[has_many]
    pub contabilletes: HasMany<Contabillete>,
    #[has_many]
    pub responsables: HasMany<Responsable>,
    #[has_many]
    pub servicios_internet: HasMany<ServicioInternet>,
}

#[factory(Oficina)]
pub struct OficinaFactory;

impl OficinaFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Oficina> {
        create!(Oficina {
            nombre_oficina: format!("Oficina {}", fake.city()),
            agencia: Agencia::factory(),
        })
    }
}
