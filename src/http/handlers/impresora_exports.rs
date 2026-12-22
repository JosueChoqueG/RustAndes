use laravel::http::Download;
use laravel::prelude::*;
use laravel::time::Dates;

use crate::actions::csv_export::build_csv_download;
use crate::http::handlers::impresoras::{ImpresoraFilters, apply_filters};
use crate::models::{Impresora, Oficina, User};

pub async fn show(_user: Authenticated<User>, Query(filters): Query<ImpresoraFilters>) -> laravel::Result<Download> {
    let base = Impresora::query().with((
        Impresora::oficina.with(Oficina::agencia),
        Impresora::responsable,
        Impresora::marca,
        Impresora::modelo,
    ));

    let impresoras = apply_filters(base, &filters)
        .order_by(Impresora::id.desc())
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
        "IP",
        "TIPO CONEXIÓN",
        "FECHA DE COMPRA",
        "RESPONSABLE",
        "ESTADO",
        "VELOCIDAD IMPRESIÓN",
        "MODELO CONSUMIBLE",
        "TIPO CONSUMIBLE",
        "CANT. IMPRESIÓN",
        "CANT. ESCANEO",
        "CANT. MANTENIMIENTOS",
        "TOTAL FALLOS",
    ];

    let rows: Vec<Vec<String>> = impresoras
        .into_iter()
        .map(|imp| {
            vec![
                imp.oficina.agencia.codigo_agencia.clone(),
                imp.oficina.agencia.nombre_agencia.clone(),
                imp.oficina.nombre_oficina.clone().unwrap_or_else(|| "N/A".into()),
                imp.tipo_impresora,
                imp.serie_impresora,
                imp.marca
                    .as_ref()
                    .map(|m| m.nombre_marca.clone())
                    .unwrap_or_else(|| "N/A".into()),
                imp.modelo
                    .as_ref()
                    .map(|m| m.nombre_modelo.clone())
                    .unwrap_or_else(|| "N/A".into()),
                imp.direccion_ip.unwrap_or_else(|| "N/A".into()),
                imp.tipo_conexion.unwrap_or_else(|| "N/A".into()),
                imp.fecha_adquisicion
                    .map(|d| d.format("%d/%m/%Y"))
                    .unwrap_or_else(|| "N/A".into()),
                imp.responsable
                    .as_ref()
                    .map(|r| r.nombre_responsable.clone())
                    .unwrap_or_else(|| "N/A".into()),
                imp.estado_impresora.unwrap_or_else(|| "N/A".into()),
                imp.velocidad_impresion.unwrap_or_else(|| "N/A".into()),
                imp.modelo_consumible.unwrap_or_else(|| "N/A".into()),
                imp.tipo_consumible.unwrap_or_else(|| "N/A".into()),
                imp.cantidad_impresion.unwrap_or(0).to_string(),
                imp.cantidad_escaneo.unwrap_or(0).to_string(),
                imp.cantidad_mantenimientos.to_string(),
                imp.cantidad_fallos.to_string(),
            ]
        })
        .collect();

    let filename = format!("Reporte_Impresoras_{}.csv", laravel::now().format("%Y%m%d_%H%M%S"));
    Ok(build_csv_download(&filename, &headers, &rows))
}
