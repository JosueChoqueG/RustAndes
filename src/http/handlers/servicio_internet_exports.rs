use laravel::http::Download;
use laravel::prelude::*;
use laravel::time::Dates;

use crate::actions::csv_export::build_csv_download;
use crate::http::handlers::servicios_internet::{ServicioInternetFilters, apply_filters};
use crate::models::{Oficina, ServicioInternet, User};

pub async fn show(
    _user: Authenticated<User>,
    Query(filters): Query<ServicioInternetFilters>,
) -> laravel::Result<Download> {
    let base = ServicioInternet::query().with(ServicioInternet::oficina.with(Oficina::agencia));

    let servicios = apply_filters(base, &filters)
        .order_by(ServicioInternet::id.desc())
        .get()
        .await?;

    let headers = [
        "CÓDIGO AGENCIA",
        "AGENCIA",
        "OFICINA",
        "PROVEEDOR",
        "TELÉFONO PROVEEDOR",
        "TIPO DE SERVICIO",
        "MEGAS (MBPS)",
        "DIRECCIÓN IP",
        "NOMBRE WIFI (SSID)",
        "CONTRASEÑA WIFI",
        "CONTRASEÑA ROUTER",
    ];

    let rows: Vec<Vec<String>> = servicios
        .into_iter()
        .map(|s| {
            vec![
                s.oficina.agencia.codigo_agencia.clone(),
                s.oficina.agencia.nombre_agencia.clone(),
                s.oficina.nombre_oficina.clone().unwrap_or_else(|| "N/A".into()),
                s.nombre_proveedor,
                s.telefono_proveedor.unwrap_or_else(|| "N/A".into()),
                s.tipo_instalacion.unwrap_or_else(|| "N/A".into()),
                s.megas_contratado,
                s.direccion_ip.unwrap_or_else(|| "N/A".into()),
                s.nombre_wifi.unwrap_or_else(|| "N/A".into()),
                s.contrasena_wifi.unwrap_or_else(|| "N/A".into()),
                s.contrasena_router.unwrap_or_else(|| "N/A".into()),
            ]
        })
        .collect();

    let filename = format!(
        "Reporte_Servicios_Internet_{}.csv",
        laravel::now().format("%Y%m%d_%H%M%S")
    );
    Ok(build_csv_download(&filename, &headers, &rows))
}
