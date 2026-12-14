use laravel::db;
use laravel::inertia::{self, props};
use laravel::prelude::*;
use serde::Deserialize;
use serde_json::json;

use crate::models::inventory::Agencia;
use crate::models::ticket::{Incidencia, Tecnico};

#[derive(Deserialize)]
pub struct IncidenciaFilters {
    pub q: Option<String>,
    pub estado: Option<String>,
    pub prioridad: Option<String>,
}

#[derive(Deserialize)]
pub struct StoreIncidenciaInput {
    pub tipo: String,
    pub modulo: String,
    pub problema: String,
    pub descripcion: Option<String>,
    pub usuario_afectado: String,
    pub agencia: String,
    pub sub_agencia: Option<String>,
    pub prioridad: String,
    pub atendido_por: u64,
}

#[derive(Deserialize)]
pub struct UpdateIncidenciaInput {
    pub estado: String,
    pub prioridad: Option<String>,
    pub atendido_por: Option<u64>,
    pub solucion: Option<String>,
}

#[derive(laravel::db::FromRow)]
struct StatusCount {
    estado: String,
    total: i64,
}

pub async fn index(Query(filters): Query<IncidenciaFilters>) -> laravel::Result<impl IntoResponse> {
    let q = filters.q.as_deref().unwrap_or("").trim().to_string();
    let estado = filters.estado.as_deref().unwrap_or("").trim().to_string();
    let prioridad = filters.prioridad.as_deref().unwrap_or("").trim().to_string();

    let mut sql = String::from(
        "SELECT i.id, i.tipo, i.modulo, i.problema, i.descripcion, i.solucion, \
         i.usuario_afectado, i.agencia, i.sub_agencia, \
         CAST(i.prioridad AS CHAR) AS prioridad, CAST(i.estado AS CHAR) AS estado, \
         i.atendido_por, u.name AS tecnico_nombre, \
         DATE_FORMAT(i.created_at, '%Y-%m-%d %H:%i') AS created_at, \
         DATE_FORMAT(i.updated_at, '%Y-%m-%d %H:%i') AS updated_at \
         FROM incidencias i \
         LEFT JOIN users u ON i.atendido_por = u.id \
         WHERE 1=1",
    );

    if !q.is_empty() {
        let esc = q.replace('\'', "''");
        sql.push_str(&format!(
            " AND (i.problema LIKE '%{0}%' OR i.usuario_afectado LIKE '%{0}%' OR i.agencia LIKE '%{0}%' OR i.descripcion LIKE '%{0}%')",
            esc
        ));
    }
    if !estado.is_empty() {
        let esc = estado.replace('\'', "''");
        sql.push_str(&format!(" AND i.estado = '{}'", esc));
    }
    if !prioridad.is_empty() {
        let esc = prioridad.replace('\'', "''");
        sql.push_str(&format!(" AND i.prioridad = '{}'", esc));
    }

    sql.push_str(" ORDER BY i.id DESC LIMIT 150");

    let incidencias = db::query_as::<Incidencia>(&sql).fetch_all().await?;

    let counts = db::query_as::<StatusCount>(
        "SELECT CAST(estado AS CHAR) AS estado, COUNT(*) AS total FROM incidencias GROUP BY estado",
    )
    .fetch_all()
    .await?;

    let mut pendientes = 0i64;
    let mut derivados = 0i64;
    let mut atendidos = 0i64;
    for row in counts {
        match row.estado.as_str() {
            "Pendiente" => pendientes = row.total,
            "Derivado" => derivados = row.total,
            "Atendido" => atendidos = row.total,
            _ => {}
        }
    }

    let tecnicos = db::query_as::<Tecnico>("SELECT id, name, email FROM users ORDER BY name")
        .fetch_all()
        .await?;

    let agencias = db::query_as::<Agencia>(
        "SELECT id, codigo_agencia, nombre_agencia FROM agencias ORDER BY codigo_agencia",
    )
    .fetch_all()
    .await?;

    Ok(inertia::render(
        "Incidencias/Index",
        props! {
            incidencias => incidencias,
            resumen => json!({
                "pendientes": pendientes,
                "derivados": derivados,
                "atendidos": atendidos,
                "total": pendientes + derivados + atendidos,
            }),
            tecnicos => tecnicos,
            agencias => agencias,
            filters => json!({
                "q": q,
                "estado": estado,
                "prioridad": prioridad,
            }),
        },
    ))
}

pub async fn store(Json(input): Json<StoreIncidenciaInput>) -> laravel::Result<impl IntoResponse> {
    db::query(
        "INSERT INTO incidencias (tipo, modulo, problema, descripcion, usuario_afectado, agencia, sub_agencia, prioridad, estado, atendido_por, created_at, updated_at) \
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pendiente', ?, NOW(), NOW())",
    )
    .bind(&input.tipo)
    .bind(&input.modulo)
    .bind(&input.problema)
    .bind(&input.descripcion)
    .bind(&input.usuario_afectado)
    .bind(&input.agencia)
    .bind(&input.sub_agencia)
    .bind(&input.prioridad)
    .bind(input.atendido_por)
    .execute()
    .await?;

    inertia::flash("toast", "Ticket de incidencia creado.");
    Ok(redirect!("/incidencias"))
}

pub async fn update(
    Path(id): Path<u64>,
    Json(input): Json<UpdateIncidenciaInput>,
) -> laravel::Result<impl IntoResponse> {
    db::query(
        "UPDATE incidencias SET estado = ?, prioridad = COALESCE(?, prioridad), atendido_por = COALESCE(?, atendido_por), solucion = COALESCE(?, solucion), updated_at = NOW() WHERE id = ?",
    )
    .bind(&input.estado)
    .bind(&input.prioridad)
    .bind(input.atendido_por)
    .bind(&input.solucion)
    .bind(id)
    .execute()
    .await?;

    inertia::flash("toast", "Ticket actualizado.");
    Ok(redirect!("/incidencias"))
}
