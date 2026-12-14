use laravel::db;
use laravel::inertia::{self, props};
use laravel::prelude::*;
use serde_json::json;

#[derive(laravel::db::FromRow, serde::Serialize)]
struct CountRow {
    total: i64,
}

#[derive(laravel::db::FromRow, serde::Serialize)]
struct GroupCount {
    label: Option<String>,
    total: i64,
}

#[derive(laravel::db::FromRow, serde::Serialize)]
struct RecentIncidencia {
    id: u64,
    problema: Option<String>,
    usuario_afectado: Option<String>,
    agencia: Option<String>,
    prioridad: Option<String>,
    estado: String,
    created_at: Option<String>,
}

pub async fn index() -> laravel::Result<impl IntoResponse> {
    let equipos_total = db::query_as::<CountRow>("SELECT COUNT(*) AS total FROM equipos")
        .fetch_one()
        .await?
        .total;
    let impresoras_total = db::query_as::<CountRow>("SELECT COUNT(*) AS total FROM impresoras")
        .fetch_one()
        .await?
        .total;
    let termicas_total = db::query_as::<CountRow>("SELECT COUNT(*) AS total FROM termicas")
        .fetch_one()
        .await?
        .total;
    let contabilletes_total = db::query_as::<CountRow>("SELECT COUNT(*) AS total FROM contabilletes")
        .fetch_one()
        .await?
        .total;

    let equipos_por_estado = db::query_as::<GroupCount>(
        "SELECT CAST(estado_equipo AS CHAR) AS label, COUNT(*) AS total FROM equipos GROUP BY estado_equipo ORDER BY total DESC",
    )
    .fetch_all()
    .await?;

    let tickets_por_estado = db::query_as::<GroupCount>(
        "SELECT CAST(estado AS CHAR) AS label, COUNT(*) AS total FROM incidencias GROUP BY estado",
    )
    .fetch_all()
    .await?;

    let agencias_total = db::query_as::<CountRow>("SELECT COUNT(*) AS total FROM agencias")
        .fetch_one()
        .await?
        .total;

    let recientes = db::query_as::<RecentIncidencia>(
        "SELECT id, problema, usuario_afectado, agencia, CAST(prioridad AS CHAR) AS prioridad, CAST(estado AS CHAR) AS estado, DATE_FORMAT(created_at, '%Y-%m-%d %H:%i') AS created_at FROM incidencias ORDER BY id DESC LIMIT 6",
    )
    .fetch_all()
    .await?;

    Ok(inertia::render(
        "Dashboard/Index",
        props! {
            stats => json!({
                "equipos": equipos_total,
                "impresoras": impresoras_total,
                "termicas": termicas_total,
                "contabilletes": contabilletes_total,
                "agencias": agencias_total,
                "equiposPorEstado": equipos_por_estado,
                "ticketsPorEstado": tickets_por_estado,
            }),
            recientes => recientes,
        },
    ))
}
