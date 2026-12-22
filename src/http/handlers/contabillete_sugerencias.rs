use laravel::prelude::*;
use serde::Serialize;

use crate::http::handlers::contabilletes::{ContabilleteFilters, apply_filters};
use crate::models::{Contabillete, Oficina, User};

#[derive(Serialize)]
pub struct ContabilleteSugerencia {
    pub id: u64,
    pub serie: String,
    pub value: String,
    pub nombre: String,
    pub marca_modelo: String,
    pub responsable: String,
    pub oficina: String,
    pub estado: Option<String>,
}

pub async fn index(
    _user: Authenticated<User>,
    Query(filters): Query<ContabilleteFilters>,
) -> laravel::Result<Json<Vec<ContabilleteSugerencia>>> {
    if filters.term().is_none() {
        return Ok(Json(Vec::new()));
    }

    let base = Contabillete::query().with((
        Contabillete::oficina.with(Oficina::agencia),
        Contabillete::responsable,
        Contabillete::marca,
        Contabillete::modelo,
    ));

    let items = apply_filters(base, &filters)
        .order_by(Contabillete::id.desc())
        .limit(8)
        .get()
        .await?;

    let resultados = items
        .into_iter()
        .map(|c| {
            let marca = c.marca.as_ref().map(|m| m.nombre_marca.as_str()).unwrap_or("");
            let modelo = c.modelo.as_ref().map(|m| m.nombre_modelo.as_str()).unwrap_or("");
            let marca_modelo = format!("{marca} {modelo}").trim().to_string();
            let value = if marca_modelo.is_empty() {
                c.serie_contabilletes.clone()
            } else {
                format!("{} - {}", c.serie_contabilletes, marca_modelo)
            };
            let nombre = if marca_modelo.is_empty() {
                "Contadora de Billetes".into()
            } else {
                marca_modelo.clone()
            };
            let responsable = c
                .responsable
                .as_ref()
                .map(|r| r.nombre_responsable.clone())
                .unwrap_or_else(|| "Sin asignar".into());
            let oficina = c.oficina.nombre_oficina.clone().unwrap_or_else(|| "Sin oficina".into());

            ContabilleteSugerencia {
                id: c.id,
                serie: c.serie_contabilletes,
                value,
                nombre,
                marca_modelo,
                responsable,
                oficina,
                estado: c.estado_contabilletes,
            }
        })
        .collect();

    Ok(Json(resultados))
}
