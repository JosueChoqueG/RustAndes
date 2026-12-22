use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Computadora, Contabillete, Impresora, Oficina};

pub const CARGOS_COMUNES: [&str; 8] = [
    "Administrador",
    "Asesor Financiero",
    "Asistente de Admisión",
    "Cajero(a)",
    "Jefe de Operaciones",
    "Soporte TI",
    "Gerente de Agencia",
    "Auxiliar de Operaciones",
];

#[model(table = "responsables")]
pub struct Responsable {
    pub id: u64,
    pub dni: Option<String>,
    pub nombre_responsable: String,
    pub cargo: Option<String>,
    pub oficina_id: Option<u64>,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,

    #[belongs_to]
    pub oficina: BelongsTo<Option<Oficina>>,
    #[has_many]
    pub computadoras: HasMany<Computadora>,
    #[has_many]
    pub impresoras: HasMany<Impresora>,
    #[has_many]
    pub contabilletes: HasMany<Contabillete>,
}

#[factory(Responsable)]
pub struct ResponsableFactory;

impl ResponsableFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Responsable> {
        create!(Responsable {
            dni: format!("{:08}", fake.unique().number(10_000_000..=99_999_999)),
            nombre_responsable: fake.name(),
            cargo: "Analista TI",
            oficina: Oficina::factory(),
        })
    }
}
