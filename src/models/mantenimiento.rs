use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::{Timestamp, civil::Date};

use crate::models::User;

pub const TIPOS_MANTENIMIENTO: [&str; 2] = ["Preventivo", "Correctivo"];
pub const TIPOS_MANTENIBLE: [&str; 3] = ["equipo", "impresora", "contabillete"];

#[model(table = "mantenimientos")]
pub struct Mantenimiento {
    pub id: u64,
    pub mantenible_type: String,
    pub mantenible_id: u64,
    pub tecnico_id: Option<u64>,
    pub tipo_mantenimiento: String,
    pub fecha_mantenimiento: Date,
    pub descripcion_mantenimiento: String,
    pub fallas_detectadas: Option<String>,
    pub soluciones_aplicadas: Option<String>,
    pub observaciones: Option<String>,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,

    #[belongs_to(foreign_key = "tecnico_id")]
    pub tecnico: BelongsTo<Option<User>>,
}

#[factory(Mantenimiento)]
pub struct MantenimientoFactory;

impl MantenimientoFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<Mantenimiento> {
        create!(Mantenimiento {
            mantenible_type: "equipo",
            mantenible_id: 1u64,
            tipo_mantenimiento: "Preventivo",
            fecha_mantenimiento: laravel::time::today(),
            descripcion_mantenimiento: "Limpieza interna y optimización del sistema",
        })
    }
}
