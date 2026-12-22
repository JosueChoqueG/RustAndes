use laravel::prelude::*;
use serde::Serialize;

use crate::http::handlers::impresoras::{ImpresoraFilters, apply_filters};
use crate::models::{Impresora, Oficina, User};

#[derive(Serialize)]
pub struct ImpresoraSugerencia {
    pub id: u64,
    pub serie: String,
    pub value: String,
    pub nombre: String,
    pub marca_modelo: String,
    pub ip: Option<String>,
    pub responsable: String,
    pub oficina: String,
    pub estado: Option<String>,
}

pub async fn index(
    _user: Authenticated<User>,
    Query(filters): Query<ImpresoraFilters>,
) -> laravel::Result<Json<Vec<ImpresoraSugerencia>>> {
    if filters.term().is_none() {
        return Ok(Json(Vec::new()));
    }

    let base = Impresora::query().with((
        Impresora::oficina.with(Oficina::agencia),
        Impresora::responsable,
        Impresora::marca,
        Impresora::modelo,
    ));

    let impresoras = apply_filters(base, &filters)
        .order_by(Impresora::id.desc())
        .limit(8)
        .get()
        .await?;

    let resultados = impresoras
        .into_iter()
        .map(|imp| {
            let marca = imp.marca.as_ref().map(|m| m.nombre_marca.as_str()).unwrap_or("");
            let modelo = imp.modelo.as_ref().map(|m| m.nombre_modelo.as_str()).unwrap_or("");
            let marca_modelo = format!("{marca} {modelo}").trim().to_string();
            let nombre = if marca_modelo.is_empty() {
                "Impresora".to_string()
            } else {
                marca_modelo.clone()
            };
            let responsable = imp
                .responsable
                .as_ref()
                .map(|r| r.nombre_responsable.clone())
                .unwrap_or_else(|| "Sin asignar".into());
            let oficina = imp
                .oficina
                .nombre_oficina
                .clone()
                .unwrap_or_else(|| "Sin oficina".into());

            ImpresoraSugerencia {
                id: imp.id,
                value: imp.serie_impresora.clone(),
                serie: imp.serie_impresora,
                nombre,
                marca_modelo,
                ip: imp.direccion_ip,
                responsable,
                oficina,
                estado: imp.estado_impresora,
            }
        })
        .collect();

    Ok(Json(resultados))
}
