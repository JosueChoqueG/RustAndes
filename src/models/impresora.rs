use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::{Timestamp, civil::Date};

use crate::models::{EstadoActivo, InformeImpresora, Marca, Modelo, Oficina, Responsable};

pub const TIPOS_CONEXION_IMPRESORA: [&str; 7] =
    ["USB", "WIFI", "ETHERNET", "WIFI-DIRECT", "SERIAL", "WI-FI", "BLUETOOTH"];

#[model(table = "impresoras")]
pub struct Impresora {
    pub id: u64,
    pub oficina_id: u64,
    pub tipo_impresora: String,
    pub marca_id: Option<u64>,
    pub modelo_id: Option<u64>,
    pub fecha_adquisicion: Option<Date>,
    pub serie_impresora: String,
    pub responsable_id: Option<u64>,
    #[default]
    pub tipo_conexion: Option<String>,
    pub nombre_host: Option<String>,
    pub direccion_ip: Option<String>,
    #[default]
    pub estado_impresora: Option<String>,
    pub estado_activo_id: Option<u16>,
    pub velocidad_impresion: Option<String>,
    pub modelo_consumible: Option<String>,
    pub tipo_consumible: Option<String>,
    pub cantidad_impresion: Option<i32>,
    pub capacidad_impresion: Option<i32>,
    pub cantidad_escaneo: Option<i32>,
    #[default]
    pub cantidad_mantenimientos: u32,
    #[default]
    pub cantidad_fallos: u32,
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
    #[has_many]
    pub informes: HasMany<InformeImpresora>,
}

#[factory(Impresora)]
pub struct ImpresoraFactory;

impl ImpresoraFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Impresora> {
        let num = fake.unique().number(1000..=999_999);
        create!(Impresora {
            oficina: Oficina::factory(),
            tipo_impresora: "Multifuncional Láser",
            marca: Marca::factory(),
            modelo: Modelo::factory(),
            serie_impresora: format!("IMP-{num}"),
            tipo_conexion: "ETHERNET",
            estado_impresora: "Operativo",
        })
    }
}
