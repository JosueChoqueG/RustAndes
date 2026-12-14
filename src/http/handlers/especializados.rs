use laravel::db;
use laravel::inertia::{self, props};
use laravel::prelude::*;
use serde::Deserialize;

use crate::models::inventory::{
    Agencia, ContabilleteDetalle, ImpresoraDetalle, MantenimientoItem, OficinaConAgencia,
    Responsable, TermicaDetalle,
};

#[derive(Deserialize)]
pub struct EspecializadosFilters {
    pub q: Option<String>,
    pub agencia_id: Option<String>,
    pub tab: Option<String>,
}

#[derive(Deserialize)]
pub struct TransferEspecializadoInput {
    pub categoria: String,
    pub oficina_id: u64,
    pub responsable_id: Option<u64>,
    pub estado: String,
}

#[derive(Deserialize)]
pub struct StoreEspecializadoInput {
    pub categoria: String,
    pub oficina_id: u64,
    pub responsable_id: Option<u64>,
    pub marca: String,
    pub modelo: String,
    pub serie: String,
    pub tipo_conexion: Option<String>,
    pub direccion_ip: Option<String>,
    pub estado: String,
}

#[derive(Deserialize)]
pub struct StoreEspecializadoMantenimientoInput {
    pub categoria: String,
    pub fecha_mantenimiento: String,
    pub tipo_mantenimiento: String,
    pub descripcion_mantenimiento: String,
    pub fallas_detectadas: Option<String>,
    pub fallas_solucion: Option<String>,
    pub observacion_general: Option<String>,
}

pub async fn index(
    Query(filters): Query<EspecializadosFilters>,
) -> laravel::Result<impl IntoResponse> {
    let q = filters.q.as_deref().unwrap_or("").trim().to_string();
    let agencia_id = filters
        .agencia_id
        .as_deref()
        .and_then(|v| v.parse::<u64>().ok());
    let tab = filters.tab.as_deref().unwrap_or("termicas").to_string();

    let mut where_clause = String::new();
    if let Some(aid) = agencia_id {
        where_clause.push_str(&format!(" AND o.agencia_id = {}", aid));
    }

    let imp_q = if !q.is_empty() {
        let esc = q.replace('\'', "''");
        format!(
            " AND (i.serie_impresora LIKE '%{0}%' OR i.modelo_impresora LIKE '%{0}%' OR i.nombre_host LIKE '%{0}%')",
            esc
        )
    } else {
        String::new()
    };

    let impresoras = db::query_as::<ImpresoraDetalle>(&format!(
        "SELECT i.id, i.oficina_id, o.nombre_oficina, a.nombre_agencia, i.tipo_impresora, i.marca_impresora, \
         i.modelo_impresora, i.serie_impresora, DATE_FORMAT(i.fecha_adquisicion, '%Y-%m-%d') AS fecha_adquisicion, \
         CAST(i.tipo_conexion AS CHAR) AS tipo_conexion, i.nombre_host, i.direccion_ip, \
         CAST(i.estado_impresora AS CHAR) AS estado_impresora, i.modelo_consumible, \
         i.cantidad_impresion, i.capacidad_impresion, i.cantidad_escaneo, i.responsable_id, r.nombre_responsable \
         FROM impresoras i \
         JOIN oficinas o ON i.oficina_id = o.id \
         JOIN agencias a ON o.agencia_id = a.id \
         LEFT JOIN responsables r ON i.responsable_id = r.id \
         WHERE 1=1 {}{} ORDER BY i.id DESC LIMIT 120",
        where_clause, imp_q
    ))
    .fetch_all()
    .await?;

    let term_q = if !q.is_empty() {
        let esc = q.replace('\'', "''");
        format!(
            " AND (t.serie_termica LIKE '%{0}%' OR t.modelo_termica LIKE '%{0}%' OR t.nombre_host LIKE '%{0}%')",
            esc
        )
    } else {
        String::new()
    };

    let termicas = db::query_as::<TermicaDetalle>(&format!(
        "SELECT t.id, t.oficina_id, o.nombre_oficina, a.nombre_agencia, t.tipo_termica, t.marca_termica, \
         t.modelo_termica, t.serie_termica, DATE_FORMAT(t.fecha_adquisicion, '%Y-%m-%d') AS fecha_adquisicion, \
         CAST(t.tipo_conexion AS CHAR) AS tipo_conexion, t.nombre_host, t.direccion_ip, \
         CAST(t.estado_termica AS CHAR) AS estado_termica, t.velocidad_impresion, \
         t.cantidad_impresion, t.responsable_id, r.nombre_responsable \
         FROM termicas t \
         JOIN oficinas o ON t.oficina_id = o.id \
         JOIN agencias a ON o.agencia_id = a.id \
         LEFT JOIN responsables r ON t.responsable_id = r.id \
         WHERE 1=1 {}{} ORDER BY t.id DESC LIMIT 120",
        where_clause, term_q
    ))
    .fetch_all()
    .await?;

    let cont_q = if !q.is_empty() {
        let esc = q.replace('\'', "''");
        format!(
            " AND (c.serie_contabilletes LIKE '%{0}%' OR c.modelo_contabilletes LIKE '%{0}%' OR c.marca_contabilletes LIKE '%{0}%')",
            esc
        )
    } else {
        String::new()
    };

    let contabilletes = db::query_as::<ContabilleteDetalle>(&format!(
        "SELECT c.id, c.oficina_id, o.nombre_oficina, a.nombre_agencia, c.tipo_contabilletes, c.marca_contabilletes, \
         c.modelo_contabilletes, c.serie_contabilletes, DATE_FORMAT(c.fecha_adquisicion, '%Y-%m-%d') AS fecha_adquisicion, \
         c.velocidad_contabilletes, c.capacidad_tolva, c.capacidad_bandeja, c.tipo_deteccion, \
         CAST(c.estado_contabilletes AS CHAR) AS estado_contabilletes, c.responsable_id, r.nombre_responsable \
         FROM contabilletes c \
         JOIN oficinas o ON c.oficina_id = o.id \
         JOIN agencias a ON o.agencia_id = a.id \
         LEFT JOIN responsables r ON c.responsable_id = r.id \
         WHERE 1=1 {}{} ORDER BY c.id DESC LIMIT 120",
        where_clause, cont_q
    ))
    .fetch_all()
    .await?;

    let agencias = db::query_as::<Agencia>(
        "SELECT id, codigo_agencia, nombre_agencia FROM agencias ORDER BY nombre_agencia",
    )
    .fetch_all()
    .await?;

    let oficinas = db::query_as::<OficinaConAgencia>(
        "SELECT o.id, o.nombre_oficina, o.agencia_id, a.codigo_agencia, a.nombre_agencia \
         FROM oficinas o JOIN agencias a ON o.agencia_id = a.id \
         ORDER BY a.nombre_agencia, o.nombre_oficina",
    )
    .fetch_all()
    .await?;

    let responsables = db::query_as::<Responsable>(
        "SELECT id, dni, nombre_responsable, cargo, oficina_id FROM responsables ORDER BY nombre_responsable",
    )
    .fetch_all()
    .await?;

    Ok(inertia::render(
        "Especializados/Index",
        props! {
            impresoras => impresoras,
            termicas => termicas,
            contabilletes => contabilletes,
            agencias => agencias,
            oficinas => oficinas,
            responsables => responsables,
            filters => serde_json::json!({
                "q": q,
                "agencia_id": filters.agencia_id,
                "tab": tab,
            }),
        },
    ))
}

pub async fn store(Json(input): Json<StoreEspecializadoInput>) -> laravel::Result<impl IntoResponse> {
    match input.categoria.as_str() {
        "impresoras" => {
            db::query(
                "INSERT INTO impresoras (oficina_id, tipo_impresora, marca_impresora, modelo_impresora, serie_impresora, responsable_id, tipo_conexion, direccion_ip, estado_impresora, created_at, updated_at) \
                 VALUES (?, 'Multifuncional', ?, ?, ?, ?, COALESCE(?, 'ETHERNET'), ?, ?, NOW(), NOW())",
            )
            .bind(input.oficina_id)
            .bind(&input.marca)
            .bind(&input.modelo)
            .bind(&input.serie)
            .bind(input.responsable_id)
            .bind(&input.tipo_conexion)
            .bind(&input.direccion_ip)
            .bind(&input.estado)
            .execute()
            .await?;
        }
        "termicas" => {
            db::query(
                "INSERT INTO termicas (oficina_id, tipo_termica, marca_termica, modelo_termica, serie_termica, responsable_id, tipo_conexion, direccion_ip, estado_termica, created_at, updated_at) \
                 VALUES (?, 'Térmica', ?, ?, ?, ?, COALESCE(?, 'USB'), ?, ?, NOW(), NOW())",
            )
            .bind(input.oficina_id)
            .bind(&input.marca)
            .bind(&input.modelo)
            .bind(&input.serie)
            .bind(input.responsable_id)
            .bind(&input.tipo_conexion)
            .bind(&input.direccion_ip)
            .bind(&input.estado)
            .execute()
            .await?;
        }
        _ => {
            db::query(
                "INSERT INTO contabilletes (oficina_id, tipo_contabilletes, marca_contabilletes, modelo_contabilletes, serie_contabilletes, responsable_id, estado_contabilletes, created_at, updated_at) \
                 VALUES (?, 'Contadora de billetes', ?, ?, ?, ?, ?, NOW(), NOW())",
            )
            .bind(input.oficina_id)
            .bind(&input.marca)
            .bind(&input.modelo)
            .bind(&input.serie)
            .bind(input.responsable_id)
            .bind(&input.estado)
            .execute()
            .await?;
        }
    }

    inertia::flash("toast", "Equipo especializado registrado.");
    Ok(redirect!(&format!("/especializados?tab={}", input.categoria)))
}

pub async fn update(
    Path(id): Path<u64>,
    Json(input): Json<TransferEspecializadoInput>,
) -> laravel::Result<impl IntoResponse> {
    let (table, estado_col) = match input.categoria.as_str() {
        "impresoras" => ("impresoras", "estado_impresora"),
        "termicas" => ("termicas", "estado_termica"),
        _ => ("contabilletes", "estado_contabilletes"),
    };

    let sql = format!(
        "UPDATE {} SET oficina_id = ?, responsable_id = ?, {} = ?, updated_at = NOW() WHERE id = ?",
        table, estado_col
    );
    db::query(&sql)
        .bind(input.oficina_id)
        .bind(input.responsable_id)
        .bind(&input.estado)
        .bind(id)
        .execute()
        .await?;

    inertia::flash("toast", "Traslado y asignación actualizados.");
    Ok(redirect!(&format!("/especializados?tab={}", input.categoria)))
}

pub async fn maintenances(
    Path((categoria, id)): Path<(String, u64)>,
) -> laravel::Result<impl IntoResponse> {
    let (table, fk) = match categoria.as_str() {
        "impresoras" => ("mantenimiento_impresora", "impresora_id"),
        "termicas" => ("mantenimiento_termica", "termica_id"),
        _ => ("mantenimiento_contabillete", "contabillete_id"),
    };

    let sql = format!(
        "SELECT id, DATE_FORMAT(fecha_mantenimiento, '%Y-%m-%d') AS fecha_mantenimiento, \
         CAST(tipo_mantenimiento AS CHAR) AS tipo_mantenimiento, \
         descripcion_mantenimiento, fallas_detectadas AS fallas, \
         fallas_solucion AS soluciones, observacion_general AS observaciones \
         FROM {} WHERE {} = {} ORDER BY fecha_mantenimiento DESC, id DESC",
        table, fk, id
    );
    let items = db::query_as::<MantenimientoItem>(&sql).fetch_all().await?;
    Ok(Json(items))
}

pub async fn store_maintenance(
    Path(id): Path<u64>,
    Json(input): Json<StoreEspecializadoMantenimientoInput>,
) -> laravel::Result<impl IntoResponse> {
    let (table, fk) = match input.categoria.as_str() {
        "impresoras" => ("mantenimiento_impresora", "impresora_id"),
        "termicas" => ("mantenimiento_termica", "termica_id"),
        _ => ("mantenimiento_contabillete", "contabillete_id"),
    };

    let sql = format!(
        "INSERT INTO {} ({}, fecha_mantenimiento, tipo_mantenimiento, descripcion_mantenimiento, fallas_detectadas, fallas_solucion, observacion_general, created_at, updated_at) \
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())",
        table, fk
    );
    db::query(&sql)
        .bind(id)
        .bind(&input.fecha_mantenimiento)
        .bind(&input.tipo_mantenimiento)
        .bind(&input.descripcion_mantenimiento)
        .bind(&input.fallas_detectadas)
        .bind(&input.fallas_solucion)
        .bind(&input.observacion_general)
        .execute()
        .await?;

    inertia::flash("toast", "Mantenimiento registrado.");
    Ok(redirect!(&format!("/especializados?tab={}", input.categoria)))
}
