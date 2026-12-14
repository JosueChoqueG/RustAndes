use laravel::db;
use laravel::inertia::{self, props};
use laravel::prelude::*;
use serde::Deserialize;

use crate::models::inventory::{
    Agencia, EquipoDetalle, HardwareCatalogo, MantenimientoItem, ModeloCatalogo, OficinaConAgencia,
    Responsable, SistemaOperativoCatalogo, TipoEquipo,
};

#[derive(Deserialize)]
pub struct EquipoFilters {
    pub q: Option<String>,
    pub agencia_id: Option<String>,
    pub estado: Option<String>,
    pub tipo_id: Option<String>,
}

#[derive(Deserialize)]
pub struct StoreEquipoInput {
    pub nombre_dispositivo: String,
    pub numero_serie: Option<String>,
    pub direccion_ip: Option<String>,
    pub direccion_mac: Option<String>,
    pub fecha_adquisicion: Option<String>,
    pub estado_equipo: String,
    pub observacion: Option<String>,
    pub antivirus: Option<String>,
    pub oficina_id: u64,
    pub tipoequipo_id: u64,
    pub hardware_id: u64,
    pub modelo_id: u64,
    pub sistemaoperativo_id: u64,
    pub responsable_id: Option<u64>,
}

#[derive(Deserialize)]
pub struct UpdateEquipoInput {
    pub nombre_dispositivo: Option<String>,
    pub direccion_ip: Option<String>,
    pub estado_equipo: Option<String>,
    pub observacion: Option<String>,
    pub oficina_id: Option<u64>,
    pub responsable_id: Option<u64>,
}

#[derive(Deserialize)]
pub struct StoreMantenimientoInput {
    pub tipo_mantenimiento: String,
    pub fecha_mantenimiento: String,
    pub descripcion_mantenimiento: String,
    pub fallas_encontradas: Option<String>,
    pub soluciones_aplicadas: Option<String>,
    pub observaciones: Option<String>,
}

pub async fn index(Query(filters): Query<EquipoFilters>) -> laravel::Result<impl IntoResponse> {
    let q = filters.q.as_deref().unwrap_or("").trim().to_string();
    let agencia_id = filters
        .agencia_id
        .as_deref()
        .and_then(|v| v.parse::<u64>().ok());
    let tipo_id = filters
        .tipo_id
        .as_deref()
        .and_then(|v| v.parse::<u64>().ok());
    let estado = filters.estado.as_deref().unwrap_or("").trim().to_string();

    let mut sql = String::from(
        "SELECT e.id, e.nombre_dispositivo, e.numero_serie, e.direccion_ip, e.direccion_mac, \
         DATE_FORMAT(e.fecha_adquisicion, '%Y-%m-%d') AS fecha_adquisicion, \
         CAST(e.estado_equipo AS CHAR) AS estado_equipo, \
         DATE_FORMAT(e.fecha_mantenimiento, '%Y-%m-%d') AS fecha_mantenimiento, \
         e.observacion, e.programas_instalados, e.antivirus, \
         e.oficina_id, o.nombre_oficina, o.agencia_id, a.nombre_agencia, \
         t.nombre_tipo AS tipo_equipo, ma.nombre_marca AS marca, mo.nombre_modelo AS modelo, \
         h.procesador, h.ram_gb, h.almacenamiento_gb, h.tipo_almacenamiento, \
         CONCAT(COALESCE(so.nombre_so, ''), ' ', COALESCE(so.version, '')) AS sistema_operativo, \
         e.responsable_id, r.nombre_responsable \
         FROM equipos e \
         JOIN oficinas o ON e.oficina_id = o.id \
         JOIN agencias a ON o.agencia_id = a.id \
         JOIN tipoequipos t ON e.tipoequipo_id = t.id \
         JOIN modelos mo ON e.modelo_id = mo.id \
         JOIN marcas ma ON mo.marca_id = ma.id \
         JOIN hardwares h ON e.hardware_id = h.id \
         JOIN sistemaoperativos so ON e.sistemaoperativo_id = so.id \
         LEFT JOIN responsables r ON e.responsable_id = r.id \
         WHERE 1=1",
    );

    if !q.is_empty() {
        let escaped = q.replace('\'', "''");
        sql.push_str(&format!(
            " AND (e.nombre_dispositivo LIKE '%{0}%' OR e.numero_serie LIKE '%{0}%' OR e.direccion_ip LIKE '%{0}%' OR r.nombre_responsable LIKE '%{0}%')",
            escaped
        ));
    }
    if let Some(aid) = agencia_id {
        sql.push_str(&format!(" AND o.agencia_id = {}", aid));
    }
    if let Some(tid) = tipo_id {
        sql.push_str(&format!(" AND e.tipoequipo_id = {}", tid));
    }
    if !estado.is_empty() {
        let escaped = estado.replace('\'', "''");
        sql.push_str(&format!(" AND e.estado_equipo = '{}'", escaped));
    }

    sql.push_str(" ORDER BY e.id DESC LIMIT 150");

    let equipos = db::query_as::<EquipoDetalle>(&sql).fetch_all().await?;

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

    let tipos = db::query_as::<TipoEquipo>("SELECT id, nombre_tipo FROM tipoequipos ORDER BY id")
        .fetch_all()
        .await?;

    let modelos = db::query_as::<ModeloCatalogo>(
        "SELECT mo.id, mo.nombre_modelo, ma.nombre_marca \
         FROM modelos mo JOIN marcas ma ON mo.marca_id = ma.id ORDER BY ma.nombre_marca, mo.nombre_modelo",
    )
    .fetch_all()
    .await?;

    let hardwares = db::query_as::<HardwareCatalogo>(
        "SELECT id, procesador, ram_gb, almacenamiento_gb, tipo_almacenamiento FROM hardwares ORDER BY id DESC LIMIT 60",
    )
    .fetch_all()
    .await?;

    let sistemas = db::query_as::<SistemaOperativoCatalogo>(
        "SELECT id, nombre_so, edicion, version FROM sistemaoperativos ORDER BY id",
    )
    .fetch_all()
    .await?;

    Ok(inertia::render(
        "Equipos/Index",
        props! {
            equipos => equipos,
            agencias => agencias,
            oficinas => oficinas,
            responsables => responsables,
            tipos => tipos,
            modelos => modelos,
            hardwares => hardwares,
            sistemas => sistemas,
            filters => serde_json::json!({
                "q": q,
                "agencia_id": filters.agencia_id,
                "estado": estado,
                "tipo_id": filters.tipo_id,
            }),
        },
    ))
}

pub async fn show(Path(id): Path<u64>) -> laravel::Result<impl IntoResponse> {
    let sql = format!(
        "SELECT e.id, e.nombre_dispositivo, e.numero_serie, e.direccion_ip, e.direccion_mac, \
         DATE_FORMAT(e.fecha_adquisicion, '%Y-%m-%d') AS fecha_adquisicion, \
         CAST(e.estado_equipo AS CHAR) AS estado_equipo, \
         DATE_FORMAT(e.fecha_mantenimiento, '%Y-%m-%d') AS fecha_mantenimiento, \
         e.observacion, e.programas_instalados, e.antivirus, \
         e.oficina_id, o.nombre_oficina, o.agencia_id, a.nombre_agencia, \
         t.nombre_tipo AS tipo_equipo, ma.nombre_marca AS marca, mo.nombre_modelo AS modelo, \
         h.procesador, h.ram_gb, h.almacenamiento_gb, h.tipo_almacenamiento, \
         CONCAT(COALESCE(so.nombre_so, ''), ' ', COALESCE(so.version, '')) AS sistema_operativo, \
         e.responsable_id, r.nombre_responsable \
         FROM equipos e \
         JOIN oficinas o ON e.oficina_id = o.id \
         JOIN agencias a ON o.agencia_id = a.id \
         JOIN tipoequipos t ON e.tipoequipo_id = t.id \
         JOIN modelos mo ON e.modelo_id = mo.id \
         JOIN marcas ma ON mo.marca_id = ma.id \
         JOIN hardwares h ON e.hardware_id = h.id \
         JOIN sistemaoperativos so ON e.sistemaoperativo_id = so.id \
         LEFT JOIN responsables r ON e.responsable_id = r.id \
         WHERE e.id = {}",
        id
    );

    let equipo = db::query_as::<EquipoDetalle>(&sql).fetch_one().await?;

    let maint_sql = format!(
        "SELECT id, DATE_FORMAT(fecha_mantenimiento, '%Y-%m-%d') AS fecha_mantenimiento, \
         CAST(tipo_mantenimiento AS CHAR) AS tipo_mantenimiento, \
         descripcion_mantenimiento, fallas_encontradas AS fallas, \
         soluciones_aplicadas AS soluciones, observaciones \
         FROM mantenimiento_pc WHERE equipo_id = {} ORDER BY fecha_mantenimiento DESC, id DESC",
        id
    );
    let mantenimientos = db::query_as::<MantenimientoItem>(&maint_sql)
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
        "Equipos/Show",
        props! {
            equipo => equipo,
            mantenimientos => mantenimientos,
            oficinas => oficinas,
            responsables => responsables,
        },
    ))
}

pub async fn store(Json(input): Json<StoreEquipoInput>) -> laravel::Result<impl IntoResponse> {
    db::query(
        "INSERT INTO equipos (nombre_dispositivo, numero_serie, direccion_ip, direccion_mac, fecha_adquisicion, estado_equipo, observacion, antivirus, oficina_id, tipoequipo_id, hardware_id, modelo_id, sistemaoperativo_id, responsable_id, created_at, updated_at) \
         VALUES (?, ?, ?, ?, NULLIF(?, ''), ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())",
    )
    .bind(&input.nombre_dispositivo)
    .bind(&input.numero_serie)
    .bind(&input.direccion_ip)
    .bind(&input.direccion_mac)
    .bind(input.fecha_adquisicion.as_deref().unwrap_or(""))
    .bind(&input.estado_equipo)
    .bind(&input.observacion)
    .bind(&input.antivirus)
    .bind(input.oficina_id)
    .bind(input.tipoequipo_id)
    .bind(input.hardware_id)
    .bind(input.modelo_id)
    .bind(input.sistemaoperativo_id)
    .bind(input.responsable_id)
    .execute()
    .await?;

    inertia::flash("toast", "Equipo registrado correctamente.");
    Ok(redirect!("/equipos"))
}

pub async fn update(
    Path(id): Path<u64>,
    Json(input): Json<UpdateEquipoInput>,
) -> laravel::Result<impl IntoResponse> {
    if let Some(oficina_id) = input.oficina_id {
        db::query("UPDATE equipos SET oficina_id = ?, updated_at = NOW() WHERE id = ?")
            .bind(oficina_id)
            .bind(id)
            .execute()
            .await?;
    }
    if input.responsable_id.is_some() {
        db::query("UPDATE equipos SET responsable_id = ?, updated_at = NOW() WHERE id = ?")
            .bind(input.responsable_id)
            .bind(id)
            .execute()
            .await?;
    }
    if let Some(estado) = input.estado_equipo {
        db::query("UPDATE equipos SET estado_equipo = ?, updated_at = NOW() WHERE id = ?")
            .bind(estado)
            .bind(id)
            .execute()
            .await?;
    }
    if let Some(ip) = input.direccion_ip {
        db::query("UPDATE equipos SET direccion_ip = ?, updated_at = NOW() WHERE id = ?")
            .bind(ip)
            .bind(id)
            .execute()
            .await?;
    }
    if let Some(obs) = input.observacion {
        db::query("UPDATE equipos SET observacion = ?, updated_at = NOW() WHERE id = ?")
            .bind(obs)
            .bind(id)
            .execute()
            .await?;
    }

    inertia::flash("toast", "Activo actualizado correctamente.");
    Ok(redirect!(&format!("/equipos/{}", id)))
}

pub async fn store_maintenance(
    Path(id): Path<u64>,
    Json(input): Json<StoreMantenimientoInput>,
) -> laravel::Result<impl IntoResponse> {
    db::query(
        "INSERT INTO mantenimiento_pc (equipo_id, tipo_mantenimiento, fecha_mantenimiento, descripcion_mantenimiento, fallas_encontradas, soluciones_aplicadas, observaciones, created_at, updated_at) \
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())",
    )
    .bind(id)
    .bind(&input.tipo_mantenimiento)
    .bind(&input.fecha_mantenimiento)
    .bind(&input.descripcion_mantenimiento)
    .bind(&input.fallas_encontradas)
    .bind(&input.soluciones_aplicadas)
    .bind(&input.observaciones)
    .execute()
    .await?;

    db::query("UPDATE equipos SET fecha_mantenimiento = ?, updated_at = NOW() WHERE id = ?")
        .bind(&input.fecha_mantenimiento)
        .bind(id)
        .execute()
        .await?;

    inertia::flash("toast", "Mantenimiento registrado en el historial.");
    Ok(redirect!(&format!("/equipos/{}", id)))
}
