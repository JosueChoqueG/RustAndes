use laravel::model::create;
use serde_json::Value;

use crate::models::BitacoraCambio;

pub async fn registrar(
    user_id: Option<u64>,
    modelo_type: &str,
    modelo_id: u64,
    accion: &str,
    datos_anteriores: Option<Value>,
    datos_nuevos: Option<Value>,
    ip_address: Option<String>,
) -> laravel::Result<BitacoraCambio> {
    create!(BitacoraCambio {
        user_id,
        modelo_type,
        modelo_id,
        accion,
        datos_anteriores,
        datos_nuevos,
        ip_address,
        created_at: laravel::now().timestamp(),
    })
    .await
}
