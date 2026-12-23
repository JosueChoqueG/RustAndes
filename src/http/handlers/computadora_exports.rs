use std::collections::HashMap;

use laravel::http::Download;
use laravel::prelude::*;
use laravel::time::Dates;

use crate::actions::csv_export::build_csv_download;
use crate::http::handlers::computadoras::{ComputadoraFilters, apply_filters};
use crate::models::{Computadora, Mantenimiento, Modelo, Oficina, User};

pub async fn show(_user: Authenticated<User>, Query(filters): Query<ComputadoraFilters>) -> laravel::Result<Download> {
    let base = Computadora::query().with((
        Computadora::oficina.with(Oficina::agencia),
        Computadora::tipo_equipo,
        Computadora::hardware,
        Computadora::modelo.with(Modelo::marca),
        Computadora::sistema_operativo,
        Computadora::responsable,
    ));

    let equipos = apply_filters(base, &filters)
        .order_by(Computadora::id.desc())
        .get()
        .await?;

    let ids: Vec<u64> = equipos.iter().map(|e| e.id).collect();
    let mut ultimos: HashMap<u64, String> = HashMap::new();
    if !ids.is_empty() {
        let mants = Mantenimiento::query()
            .filter(Mantenimiento::mantenible_type.eq("equipo") & Mantenimiento::mantenible_id.is_in(ids))
            .order_by(Mantenimiento::fecha_mantenimiento.desc())
            .get()
            .await?;
        for m in mants {
            ultimos
                .entry(m.mantenible_id)
                .or_insert_with(|| m.fecha_mantenimiento.format("%d/%m/%Y"));
        }
    }

    let headers = [
        "CÓDIGO AGENCIA",
        "NOMBRE DE AGENCIA",
        "NOMBRE DE OFICINA",
        "NOMBRE EQUIPO",
        "SERIE",
        "MARCA",
        "MODELO",
        "TIPO",
        "SISTEMA OPERATIVO",
        "IP",
        "MAC",
        "FECHA DE COMPRA",
        "FECHA MANT. PC",
        "RESPONSABLE",
        "ESTADO",
        "CPU / PROCESADOR",
        "RAM (GB)",
        "DISCO / ALMACENAMIENTO",
        "ANTIVIRUS",
        "OBSERVACIÓN",
    ];

    let rows: Vec<Vec<String>> = equipos
        .into_iter()
        .map(|e| {
            let disco = format!(
                "{} {}",
                e.hardware
                    .almacenamiento_gb
                    .map(|g| g.to_string())
                    .unwrap_or_else(|| "N/A".into()),
                e.hardware.tipo_almacenamiento.as_deref().unwrap_or("")
            )
            .trim()
            .to_string();

            vec![
                e.oficina.agencia.codigo_agencia.clone(),
                e.oficina.agencia.nombre_agencia.clone(),
                e.oficina.nombre_oficina.clone().unwrap_or_else(|| "N/A".into()),
                e.nombre_dispositivo.clone(),
                e.numero_serie.unwrap_or_else(|| "N/A".into()),
                e.modelo.marca.nombre_marca.clone(),
                e.modelo.nombre_modelo.clone(),
                e.tipo_equipo.nombre_tipo.clone(),
                e.sistema_operativo.nombre_completo(),
                e.direccion_ip.unwrap_or_else(|| "N/A".into()),
                e.direccion_mac.unwrap_or_else(|| "N/A".into()),
                e.fecha_adquisicion
                    .map(|d| d.format("%d/%m/%Y"))
                    .unwrap_or_else(|| "N/A".into()),
                ultimos.get(&e.id).cloned().unwrap_or_else(|| "N/A".into()),
                e.responsable
                    .as_ref()
                    .map(|r| r.nombre_responsable.clone())
                    .unwrap_or_else(|| "N/A".into()),
                e.estado_equipo.unwrap_or_else(|| "N/A".into()),
                e.hardware.procesador.clone().unwrap_or_else(|| "N/A".into()),
                e.hardware.ram_gb.map(|r| r.to_string()).unwrap_or_else(|| "N/A".into()),
                disco,
                e.antivirus.unwrap_or_else(|| "N/A".into()),
                e.observacion.unwrap_or_else(|| "N/A".into()),
            ]
        })
        .collect();

    let filename = format!("Reporte_Equipos_{}.csv", laravel::now().format("%Y%m%d_%H%M%S"));
    Ok(build_csv_download(&filename, &headers, &rows))
}
