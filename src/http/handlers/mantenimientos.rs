use std::collections::HashMap;

use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::civil::Date;
use laravel::validation::ValidRequest;
use serde::Serialize;

use crate::models::{Computadora, Contabillete, Impresora, Mantenimiento, Modelo, TIPOS_MANTENIMIENTO, User};

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct MantenimientoFilters {
    pub mantenible_type: Option<String>,
    pub mantenible_id: Option<u64>,
    pub tipo_mantenimiento: Option<String>,
    pub search: Option<String>,
}

#[laravel::input(fills = Mantenimiento)]
#[validate(authenticated)]
pub struct MantenimientoInput {
    #[validate(required, one_of(["equipo", "impresora", "contabillete"]))]
    pub mantenible_type: String,
    #[validate(required, min_value(1))]
    pub mantenible_id: u64,
    #[validate(exists(User::id))]
    pub tecnico_id: Option<u64>,
    #[validate(required, one_of(["Preventivo", "Correctivo"]))]
    pub tipo_mantenimiento: String,
    #[validate(required)]
    pub fecha_mantenimiento: Date,
    #[validate(required)]
    pub descripcion_mantenimiento: String,
    pub fallas_detectadas: Option<String>,
    pub soluciones_aplicadas: Option<String>,
    pub observaciones: Option<String>,
}

#[derive(Serialize)]
pub struct ActivoSummary {
    pub nombre: String,
    pub detalle: String,
    pub serie: String,
    pub oficina: String,
}

#[derive(Serialize)]
pub struct ActivoOption {
    pub id: u64,
    pub label: String,
    pub serie: String,
}

pub async fn index(_user: Authenticated<User>, Query(filters): Query<MantenimientoFilters>) -> laravel::Result<Page> {
    let mut query = Mantenimiento::query().with(Mantenimiento::tecnico);

    if let Some(t) = filters.mantenible_type.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(Mantenimiento::mantenible_type.eq(t));
    }

    if let Some(id) = filters.mantenible_id {
        query = query.filter(Mantenimiento::mantenible_id.eq(id));
    }

    if let Some(tipo) = filters.tipo_mantenimiento.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(Mantenimiento::tipo_mantenimiento.eq(tipo));
    }

    if let Some(s) = filters.search.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
        query = query.filter(
            Mantenimiento::descripcion_mantenimiento.contains(s)
                | Mantenimiento::fallas_detectadas.contains(s)
                | Mantenimiento::soluciones_aplicadas.contains(s)
                | Mantenimiento::observaciones.contains(s),
        );
    }

    let mantenimientos = query
        .order_by(Mantenimiento::fecha_mantenimiento.desc())
        .order_by(Mantenimiento::id.desc())
        .paginate(15)
        .await?
        .appends(&filters);

    let activos_map = build_activos_map(mantenimientos.items()).await?;

    let total = Mantenimiento::query().count().await?;
    let preventivos = Mantenimiento::query()
        .filter(Mantenimiento::tipo_mantenimiento.eq("Preventivo"))
        .count()
        .await?;
    let correctivos = Mantenimiento::query()
        .filter(Mantenimiento::tipo_mantenimiento.eq("Correctivo"))
        .count()
        .await?;

    let now = laravel::now();
    let first_day = now.first_of_month()?.date();
    let last_day = now.last_of_month()?.date();
    let mes_actual = Mantenimiento::query()
        .filter(Mantenimiento::fecha_mantenimiento.between(first_day, last_day))
        .count()
        .await?;

    let tecnicos = User::query().order_by(User::name).get().await?;

    let equipos_options: Vec<ActivoOption> = Computadora::query()
        .order_by(Computadora::nombre_dispositivo)
        .get()
        .await?
        .into_iter()
        .map(|e| ActivoOption {
            id: e.id,
            label: format!(
                "{} ({})",
                e.nombre_dispositivo,
                e.numero_serie.as_deref().unwrap_or("S/N")
            ),
            serie: e.numero_serie.unwrap_or_else(|| "S/N".into()),
        })
        .collect();

    let impresoras_options: Vec<ActivoOption> = Impresora::query()
        .with((Impresora::marca, Impresora::modelo))
        .order_by(Impresora::id.desc())
        .get()
        .await?
        .into_iter()
        .map(|i| {
            let mm = format!(
                "{} {}",
                i.marca.as_ref().map(|m| m.nombre_marca.as_str()).unwrap_or(""),
                i.modelo.as_ref().map(|m| m.nombre_modelo.as_str()).unwrap_or("")
            )
            .trim()
            .to_string();
            ActivoOption {
                id: i.id,
                label: format!(
                    "{} ({})",
                    if mm.is_empty() { &i.tipo_impresora } else { &mm },
                    i.serie_impresora
                ),
                serie: i.serie_impresora,
            }
        })
        .collect();

    let contabilletes_options: Vec<ActivoOption> = Contabillete::query()
        .with((Contabillete::marca, Contabillete::modelo))
        .order_by(Contabillete::id.desc())
        .get()
        .await?
        .into_iter()
        .map(|c| {
            let mm = format!(
                "{} {}",
                c.marca.as_ref().map(|m| m.nombre_marca.as_str()).unwrap_or(""),
                c.modelo.as_ref().map(|m| m.nombre_modelo.as_str()).unwrap_or("")
            )
            .trim()
            .to_string();
            ActivoOption {
                id: c.id,
                label: format!(
                    "{} ({})",
                    if mm.is_empty() { &c.tipo_contabilletes } else { &mm },
                    c.serie_contabilletes
                ),
                serie: c.serie_contabilletes,
            }
        })
        .collect();

    Ok(inertia::render(
        "Operations/Mantenimientos",
        props! {
            mantenimientos,
            activos_map,
            filters,
            stats => serde_json::json!({
                "total": total,
                "preventivos": preventivos,
                "correctivos": correctivos,
                "mes_actual": mes_actual,
            }),
            tecnicos,
            equipos_options,
            impresoras_options,
            contabilletes_options,
            tipos_mantenimiento => TIPOS_MANTENIMIENTO,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    input: ValidRequest<MantenimientoInput>,
) -> laravel::Result<Redirect> {
    let (mut form, request) = input.into_parts();

    if form.tecnico_id.is_none() {
        form.tecnico_id = Some(user.id);
    }

    create!(Mantenimiento { ..form }).await?;
    inertia::flash("toast", "Mantenimiento registrado correctamente.")?;

    if request.header("referer").is_some() {
        return Ok(Redirect::back());
    }

    Ok(redirect!(index))
}

pub async fn update(
    mut mantenimiento: Mantenimiento,
    Valid(form): Valid<MantenimientoInput>,
) -> laravel::Result<Redirect> {
    update!(mantenimiento { ..form }).await?;
    inertia::flash("toast", "Mantenimiento actualizado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, mantenimiento: Mantenimiento) -> laravel::Result<Redirect> {
    mantenimiento.delete().await?;
    inertia::flash("toast", "Mantenimiento eliminado correctamente.")?;

    Ok(redirect!(index))
}

async fn build_activos_map(items: &[Mantenimiento]) -> laravel::Result<HashMap<String, ActivoSummary>> {
    let mut equipo_ids = Vec::new();
    let mut imp_ids = Vec::new();
    let mut cont_ids = Vec::new();

    for m in items {
        match m.mantenible_type.as_str() {
            "equipo" => equipo_ids.push(m.mantenible_id),
            "impresora" => imp_ids.push(m.mantenible_id),
            "contabillete" => cont_ids.push(m.mantenible_id),
            _ => {}
        }
    }

    let mut map = HashMap::new();

    if !equipo_ids.is_empty() {
        let equipos = Computadora::query()
            .with((Computadora::modelo.with(Modelo::marca), Computadora::oficina))
            .filter(Computadora::id.is_in(equipo_ids))
            .get()
            .await?;
        for e in equipos {
            map.insert(
                format!("equipo_{}", e.id),
                ActivoSummary {
                    nombre: e.nombre_dispositivo,
                    detalle: format!("{} {}", e.modelo.marca.nombre_marca, e.modelo.nombre_modelo)
                        .trim()
                        .to_string(),
                    serie: e.numero_serie.unwrap_or_else(|| "S/N".into()),
                    oficina: e.oficina.nombre_oficina.clone().unwrap_or_else(|| "—".into()),
                },
            );
        }
    }

    if !imp_ids.is_empty() {
        let impresoras = Impresora::query()
            .with((Impresora::marca, Impresora::modelo, Impresora::oficina))
            .filter(Impresora::id.is_in(imp_ids))
            .get()
            .await?;
        for i in impresoras {
            let nombre = format!(
                "{} {}",
                i.marca.as_ref().map(|m| m.nombre_marca.as_str()).unwrap_or(""),
                i.modelo
                    .as_ref()
                    .map(|m| m.nombre_modelo.as_str())
                    .unwrap_or("Impresora")
            )
            .trim()
            .to_string();
            map.insert(
                format!("impresora_{}", i.id),
                ActivoSummary {
                    nombre,
                    detalle: i.tipo_impresora,
                    serie: i.serie_impresora,
                    oficina: i.oficina.nombre_oficina.clone().unwrap_or_else(|| "—".into()),
                },
            );
        }
    }

    if !cont_ids.is_empty() {
        let contabilletes = Contabillete::query()
            .with((Contabillete::marca, Contabillete::modelo, Contabillete::oficina))
            .filter(Contabillete::id.is_in(cont_ids))
            .get()
            .await?;
        for c in contabilletes {
            let nombre = format!(
                "{} {}",
                c.marca.as_ref().map(|m| m.nombre_marca.as_str()).unwrap_or(""),
                c.modelo
                    .as_ref()
                    .map(|m| m.nombre_modelo.as_str())
                    .unwrap_or("Contabillete")
            )
            .trim()
            .to_string();
            map.insert(
                format!("contabillete_{}", c.id),
                ActivoSummary {
                    nombre,
                    detalle: c.tipo_contabilletes,
                    serie: c.serie_contabilletes,
                    oficina: c.oficina.nombre_oficina.clone().unwrap_or_else(|| "—".into()),
                },
            );
        }
    }

    Ok(map)
}
