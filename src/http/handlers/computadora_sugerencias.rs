use laravel::prelude::*;
use serde::Serialize;

use crate::http::handlers::computadoras::{ComputadoraFilters, apply_filters};
use crate::models::{Computadora, Modelo, Oficina, User};

#[derive(Serialize)]
pub struct ComputadoraSugerencia {
    pub id: u64,
    pub serie: Option<String>,
    pub value: String,
    pub nombre: String,
    pub marca_modelo: String,
    pub responsable: String,
    pub oficina: String,
    pub estado: Option<String>,
}

pub async fn index(
    _user: Authenticated<User>,
    Query(filters): Query<ComputadoraFilters>,
) -> laravel::Result<Json<Vec<ComputadoraSugerencia>>> {
    if filters.term().is_none() {
        return Ok(Json(Vec::new()));
    }

    let base = Computadora::query().with((
        Computadora::oficina.with(Oficina::agencia),
        Computadora::modelo.with(Modelo::marca),
        Computadora::responsable,
        Computadora::tipo_equipo,
    ));

    let equipos = apply_filters(base, &filters)
        .order_by(Computadora::id.desc())
        .limit(8)
        .get()
        .await?;

    let resultados = equipos
        .into_iter()
        .map(|e| {
            let marca_modelo = format!("{} {}", e.modelo.marca.nombre_marca, e.modelo.nombre_modelo)
                .trim()
                .to_string();
            let value = e
                .numero_serie
                .clone()
                .filter(|s| !s.is_empty())
                .unwrap_or_else(|| e.nombre_dispositivo.clone());
            let responsable = e
                .responsable
                .as_ref()
                .map(|r| r.nombre_responsable.clone())
                .unwrap_or_else(|| "Sin asignar".to_string());
            let oficina = e
                .oficina
                .nombre_oficina
                .clone()
                .unwrap_or_else(|| "Sin oficina".to_string());

            ComputadoraSugerencia {
                id: e.id,
                serie: e.numero_serie,
                value,
                nombre: e.nombre_dispositivo,
                marca_modelo,
                responsable,
                oficina,
                estado: e.estado_equipo,
            }
        })
        .collect();

    Ok(Json(resultados))
}
