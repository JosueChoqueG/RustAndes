use laravel::http::Download;
use laravel::prelude::*;
use laravel::time::Dates;

use crate::actions::csv_export::build_csv_download;
use crate::http::handlers::contabilletes::{ContabilleteFilters, apply_filters};
use crate::models::{Contabillete, Oficina, User};

pub async fn show(_user: Authenticated<User>, Query(filters): Query<ContabilleteFilters>) -> laravel::Result<Download> {
    let base = Contabillete::query().with((
        Contabillete::oficina.with(Oficina::agencia),
        Contabillete::responsable,
        Contabillete::marca,
        Contabillete::modelo,
    ));

    let contabilletes = apply_filters(base, &filters)
        .order_by(Contabillete::id.desc())
        .get()
        .await?;

    let headers = [
        "CÓDIGO AGENCIA",
        "NOMBRE DE AGENCIA",
        "NOMBRE DE OFICINA",
        "TIPO",
        "SERIE",
        "MARCA",
        "MODELO",
        "FECHA DE COMPRA",
        "RESPONSABLE",
        "ESTADO",
        "VELOCIDAD",
        "CAPACIDAD TOLVA",
        "CAPACIDAD BANDEJA",
        "TIPO DETECCIÓN",
        "PANTALLA",
    ];

    let rows: Vec<Vec<String>> = contabilletes
        .into_iter()
        .map(|c| {
            vec![
                c.oficina.agencia.codigo_agencia.clone(),
                c.oficina.agencia.nombre_agencia.clone(),
                c.oficina.nombre_oficina.clone().unwrap_or_else(|| "N/A".into()),
                c.tipo_contabilletes,
                c.serie_contabilletes,
                c.marca
                    .as_ref()
                    .map(|m| m.nombre_marca.clone())
                    .unwrap_or_else(|| "N/A".into()),
                c.modelo
                    .as_ref()
                    .map(|m| m.nombre_modelo.clone())
                    .unwrap_or_else(|| "N/A".into()),
                c.fecha_adquisicion
                    .map(|d| d.format("%d/%m/%Y"))
                    .unwrap_or_else(|| "N/A".into()),
                c.responsable
                    .as_ref()
                    .map(|r| r.nombre_responsable.clone())
                    .unwrap_or_else(|| "N/A".into()),
                c.estado_contabilletes.unwrap_or_else(|| "N/A".into()),
                c.velocidad_contabilletes.unwrap_or_else(|| "N/A".into()),
                c.capacidad_tolva.map(|v| v.to_string()).unwrap_or_else(|| "N/A".into()),
                c.capacidad_bandeja
                    .map(|v| v.to_string())
                    .unwrap_or_else(|| "N/A".into()),
                c.tipo_deteccion.unwrap_or_else(|| "N/A".into()),
                c.pantalla_contabilletes.unwrap_or_else(|| "N/A".into()),
            ]
        })
        .collect();

    let filename = format!("Reporte_Contadoras_{}.csv", laravel::now().format("%Y%m%d_%H%M%S"));
    Ok(build_csv_download(&filename, &headers, &rows))
}
