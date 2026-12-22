use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::{Timestamp, civil::Date};

use crate::models::{EstadoActivo, Marca, Modelo, Oficina, Responsable};

#[model(table = "contabilletes")]
pub struct Contabillete {
    pub id: u64,
    pub oficina_id: u64,
    #[default]
    pub tipo_contabilletes: String,
    pub marca_id: Option<u64>,
    pub modelo_id: Option<u64>,
    pub fecha_adquisicion: Option<Date>,
    pub serie_contabilletes: String,
    pub responsable_id: Option<u64>,
    pub velocidad_contabilletes: Option<String>,
    pub capacidad_tolva: Option<u32>,
    pub capacidad_bandeja: Option<u32>,
    pub tipo_deteccion: Option<String>,
    pub pantalla_contabilletes: Option<String>,
    #[default]
    pub estado_contabilletes: Option<String>,
    pub estado_activo_id: Option<u16>,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,

    #[belongs_to]
    pub oficina: BelongsTo<Oficina>,
    #[belongs_to]
    pub marca: BelongsTo<Option<Marca>>,
    #[belongs_to]
    pub modelo: BelongsTo<Option<Modelo>>,
    #[belongs_to]
    pub responsable: BelongsTo<Option<Responsable>>,
    #[belongs_to]
    pub estado_activo: BelongsTo<Option<EstadoActivo>>,
}

#[factory(Contabillete)]
pub struct ContabilleteFactory;

impl ContabilleteFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Contabillete> {
        let num = fake.unique().number(1000..=999_999);
        create!(Contabillete {
            oficina: Oficina::factory(),
            tipo_contabilletes: "Contadora de billetes",
            marca: Marca::factory(),
            modelo: Modelo::factory(),
            serie_contabilletes: format!("CB-{num}"),
            estado_contabilletes: "Operativo",
        })
    }
}
