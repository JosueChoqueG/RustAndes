use laravel::model::model;
use laravel::time::Timestamp;

pub const ESTADOS_ACTIVO: [&str; 5] = [
    "Operativo",
    "Operativo con Observacion",
    "En mantenimiento",
    "Fuera de servicio",
    "Baja",
];

#[model(table = "estados_activo")]
pub struct EstadoActivo {
    pub id: u16,
    pub nombre: String,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,
}
