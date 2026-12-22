use std::collections::BTreeMap;

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::time::{Dates, ToSpan};
use serde::Serialize;

use crate::models::{
    Agencia, Computadora, Contabillete, Impresora, Incidencia, Mantenimiento, Oficina, ServicioInternet, User,
};

#[derive(Serialize)]
struct LabelCount {
    label: String,
    total: u64,
}

#[laravel::auth::page(home)]
pub async fn show(_user: Authenticated<User>) -> laravel::Result<Page> {
    let total_equipos = Computadora::query().count().await?;
    let equipos_operativos = Computadora::query()
        .filter(Computadora::estado_equipo.contains("Operativo") & !Computadora::estado_equipo.contains("Observacion"))
        .count()
        .await?;
    let equipos_observacion = Computadora::query()
        .filter(Computadora::estado_equipo.contains("Observacion"))
        .count()
        .await?;
    let equipos_baja = Computadora::query()
        .filter(Computadora::estado_equipo.is_in(["Baja", "De baja", "Fuera de servicio"]))
        .count()
        .await?;

    let total_impresoras = Impresora::query().count().await?;
    let total_termicas = Impresora::query()
        .filter(Impresora::tipo_impresora.contains("Térmica") | Impresora::tipo_impresora.contains("Termica"))
        .count()
        .await?;
    let total_contabilletes = Contabillete::query().count().await?;
    let total_servicios = ServicioInternet::query().count().await?;
    let total_agencias = Agencia::query().count().await?;
    let total_oficinas = Oficina::query().count().await?;

    let total_mantenimientos = Mantenimiento::query().count().await?;
    let mantenimientos_preventivos = Mantenimiento::query()
        .filter(Mantenimiento::tipo_mantenimiento.eq("Preventivo"))
        .count()
        .await?;
    let mantenimientos_correctivos = Mantenimiento::query()
        .filter(Mantenimiento::tipo_mantenimiento.eq("Correctivo"))
        .count()
        .await?;

    let total_incidencias = Incidencia::query().count().await?;
    let incidencias_pendientes = Incidencia::query()
        .filter(Incidencia::estado.eq("Pendiente"))
        .count()
        .await?;

    let estados_list = Computadora::query()
        .filter(Computadora::estado_equipo.is_not_null())
        .pluck(Computadora::estado_equipo)
        .await?;
    let mut estado_map: BTreeMap<String, u64> = BTreeMap::new();
    for estado in estados_list.into_iter().flatten() {
        *estado_map.entry(estado).or_insert(0) += 1;
    }
    let mut equipos_por_estado: Vec<LabelCount> = estado_map
        .into_iter()
        .map(|(label, total)| LabelCount { label, total })
        .collect();
    equipos_por_estado.sort_by_key(|a| std::cmp::Reverse(a.total));

    let tipos_activo = Mantenimiento::query().pluck(Mantenimiento::mantenible_type).await?;
    let mut activo_map: BTreeMap<String, u64> = BTreeMap::new();
    for tipo in tipos_activo {
        *activo_map.entry(tipo).or_insert(0) += 1;
    }
    let mut mantenimientos_por_activo: Vec<LabelCount> = activo_map
        .into_iter()
        .map(|(label, total)| LabelCount { label, total })
        .collect();
    mantenimientos_por_activo.sort_by_key(|a| std::cmp::Reverse(a.total));

    let now = laravel::now();
    let start_date = now.minus(5.months()).first_of_month()?.date();
    let fechas_recientes = Mantenimiento::query()
        .filter(Mantenimiento::fecha_mantenimiento.ge(start_date))
        .pluck(Mantenimiento::fecha_mantenimiento)
        .await?;

    let mut meses_counts: BTreeMap<String, u64> = BTreeMap::new();
    for fecha in fechas_recientes {
        let key = fecha.format("%Y-%m");
        *meses_counts.entry(key).or_insert(0) += 1;
    }

    let mut tendencia: Vec<LabelCount> = Vec::with_capacity(6);
    for i in (0..=5).rev() {
        let dt = now.minus(i.months());
        let key = dt.format("%Y-%m");
        let label = format!("{} {}", spanish_month_short(dt.month()), dt.year());
        let total = meses_counts.get(&key).copied().unwrap_or(0);
        tendencia.push(LabelCount { label, total });
    }

    let mantenimientos_recientes = Mantenimiento::query()
        .with(Mantenimiento::tecnico)
        .order_by(Mantenimiento::fecha_mantenimiento.desc())
        .order_by(Mantenimiento::id.desc())
        .limit(8)
        .get()
        .await?;

    Ok(inertia::render(
        "Dashboard",
        props! {
            kpis => serde_json::json!({
                "total_equipos": total_equipos,
                "equipos_operativos": equipos_operativos,
                "equipos_observacion": equipos_observacion,
                "equipos_baja": equipos_baja,
                "total_impresoras": total_impresoras,
                "total_termicas": total_termicas,
                "total_contabilletes": total_contabilletes,
                "total_servicios": total_servicios,
                "total_agencias": total_agencias,
                "total_oficinas": total_oficinas,
                "total_mantenimientos": total_mantenimientos,
                "mantenimientos_preventivos": mantenimientos_preventivos,
                "mantenimientos_correctivos": mantenimientos_correctivos,
                "total_incidencias": total_incidencias,
                "incidencias_pendientes": incidencias_pendientes,
            }),
            equipos_por_estado,
            mantenimientos_por_activo,
            tendencia,
            mantenimientos_recientes,
        },
    ))
}

fn spanish_month_short(month: i8) -> &'static str {
    match month {
        1 => "Ene",
        2 => "Feb",
        3 => "Mar",
        4 => "Abr",
        5 => "May",
        6 => "Jun",
        7 => "Jul",
        8 => "Ago",
        9 => "Sep",
        10 => "Oct",
        11 => "Nov",
        12 => "Dic",
        _ => "---",
    }
}
