use laravel::config::Section;
use laravel::prelude::*;
use laravel::time::Dates;
use laravel::validation::ValidRequest;
use serde_json::{Value, json};

use crate::actions::agent_sync::{self, AgentSyncPayload, SyncOutcome};
use crate::config::services::AndesAgent;

#[laravel::query]
pub struct TokenQuery {
    pub token: Option<String>,
}

#[laravel::input]
#[validate(anyone)]
pub struct AgentSyncInput {
    pub token: Option<String>,
    #[validate(required, max_length(100))]
    pub hostname: String,
    #[validate(max_length(100))]
    pub serial_number: Option<String>,
    #[validate(max_length(30))]
    pub mac_address: Option<String>,
    #[validate(max_length(45))]
    pub ip_address: Option<String>,
    #[validate(max_length(100))]
    pub manufacturer: Option<String>,
    #[validate(max_length(100))]
    pub model: Option<String>,
    #[validate(max_length(150))]
    pub processor: Option<String>,
    pub ram_gb: Option<f64>,
    pub storage_gb: Option<f64>,
    #[validate(max_length(30))]
    pub storage_type: Option<String>,
    #[validate(max_length(60))]
    pub os_name: Option<String>,
    #[validate(max_length(60))]
    pub os_edition: Option<String>,
    #[validate(max_length(30))]
    pub os_version: Option<String>,
    #[validate(max_length(100))]
    pub antivirus: Option<String>,
    #[validate(max_length(50))]
    pub chassis_type: Option<String>,
    pub installed_software: Option<String>,
    pub printers: Option<Value>,
    #[validate(max_length(100))]
    pub logged_user: Option<String>,
}

pub async fn show(config: Section<AndesAgent>, Query(query): Query<TokenQuery>, request: Request) -> Response {
    if !is_valid_token(&config.token, &request, query.token.as_deref()) {
        return unauthorized_response();
    }

    Json(json!({
        "success": true,
        "status": "online",
        "server": "AndesPC Management Server (Rust)",
        "version": "1.0.0",
        "timestamp": laravel::now().format("%Y-%m-%dT%H:%M:%SZ"),
    }))
    .into_response()
}

pub async fn store(
    config: Section<AndesAgent>,
    Query(query): Query<TokenQuery>,
    input: ValidRequest<AgentSyncInput>,
) -> laravel::Result<Response> {
    let (form, request) = input.into_parts();
    let fallback_token = form.token.as_deref().or(query.token.as_deref());

    if !is_valid_token(&config.token, &request, fallback_token) {
        return Ok(unauthorized_response());
    }

    let client_ip = Some(request.ip().to_string());
    let payload = AgentSyncPayload {
        hostname: form.hostname,
        serial_number: form.serial_number,
        mac_address: form.mac_address,
        ip_address: form.ip_address,
        manufacturer: form.manufacturer,
        model: form.model,
        processor: form.processor,
        ram_gb: form.ram_gb,
        storage_gb: form.storage_gb,
        storage_type: form.storage_type,
        os_name: form.os_name,
        os_edition: form.os_edition,
        os_version: form.os_version,
        antivirus: form.antivirus,
        chassis_type: form.chassis_type,
        installed_software: form.installed_software,
        printers: form.printers,
        logged_user: form.logged_user,
    };

    match agent_sync::sync_telemetry(payload, client_ip).await? {
        SyncOutcome::Ok(result) => Ok(Json(result).into_response()),
        SyncOutcome::MissingBaseCatalogs(msg) => Ok((
            StatusCode::UNPROCESSABLE_ENTITY,
            Json(json!({
                "success": false,
                "message": msg,
            })),
        )
            .into_response()),
    }
}

fn is_valid_token(expected: &str, request: &Request, fallback: Option<&str>) -> bool {
    let provided = request
        .header("x-andes-token")
        .or_else(|| request.bearer_token())
        .or(fallback)
        .unwrap_or("");

    !provided.is_empty() && constant_time_eq(expected.as_bytes(), provided.as_bytes())
}

fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    let mut diff = 0u8;
    for (&x, &y) in a.iter().zip(b.iter()) {
        diff |= x ^ y;
    }
    diff == 0
}

fn unauthorized_response() -> Response {
    (
        StatusCode::UNAUTHORIZED,
        Json(json!({
            "success": false,
            "message": "Acceso no autorizado: Token de agente inválido o ausente.",
        })),
    )
        .into_response()
}
