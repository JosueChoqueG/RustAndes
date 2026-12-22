use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::User;

#[model(table = "bitacora_cambios")]
pub struct BitacoraCambio {
    pub id: u64,
    pub user_id: Option<u64>,
    pub modelo_type: String,
    pub modelo_id: u64,
    pub accion: String,
    pub datos_anteriores: Option<serde_json::Value>,
    pub datos_nuevos: Option<serde_json::Value>,
    pub ip_address: Option<String>,
    #[default]
    pub created_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<Option<User>>,
}
