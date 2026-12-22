use laravel::db::Json;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::{Timestamp, civil::Date};

use crate::models::{Impresora, User};

pub const TIPOS_INFORME_IMPRESORA: [&str; 5] = ["Atasco de Papel", "Mantenimiento", "Falla", "Revisión", "Otro"];

pub const ESTADOS_INFORME_EQUIPO: [&str; 4] = ["OPTIMO", "BUENO", "REGULAR", "DEFICIENTE"];

#[model(table = "informes_impresora")]
pub struct InformeImpresora {
    pub id: u64,
    pub impresora_id: u64,
    pub fecha_informe: Date,
    pub tecnico_nombre: Option<String>,
    pub tecnico_id: Option<u64>,
    pub tipo_informe: String,
    pub incidencias: Option<String>,
    pub procedimientos: Option<Json<Vec<String>>>,
    pub descripcion_problema: Option<String>,
    pub diagnostico: Option<String>,
    pub acciones_realizadas: Option<String>,
    pub contador_copias: Option<u32>,
    pub imagen_01_path: Option<String>,
    pub imagen_01_caption: Option<String>,
    pub imagen_02_path: Option<String>,
    pub imagen_02_caption: Option<String>,
    pub recomendaciones: Option<String>,
    #[default]
    pub estado_equipo: String,
    #[default]
    pub en_garantia: bool,
    pub observaciones: Option<String>,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,

    #[belongs_to]
    pub impresora: BelongsTo<Impresora>,
    #[belongs_to(foreign_key = "tecnico_id")]
    pub tecnico: BelongsTo<Option<User>>,
}

#[factory(InformeImpresora)]
pub struct InformeImpresoraFactory;

impl InformeImpresoraFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<InformeImpresora> {
        create!(InformeImpresora {
            impresora: Impresora::factory(),
            fecha_informe: laravel::time::today(),
            tecnico_nombre: "Técnico Soporte TI",
            tipo_informe: "Mantenimiento",
            incidencias: "Limpieza de rodillos y fusor",
            estado_equipo: "OPTIMO",
            en_garantia: false,
        })
    }
}
