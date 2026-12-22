use laravel::db::Json as DbJson;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::storage;
use laravel::time::civil::Date;
use serde::Serialize;

use crate::models::{ESTADOS_INFORME_EQUIPO, Impresora, InformeImpresora, Oficina, TIPOS_INFORME_IMPRESORA, User};

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct InformeImpresoraFilters {
    pub impresora_id: Option<u64>,
    pub tipo_informe: Option<String>,
    pub fecha_inicio: Option<Date>,
    pub fecha_fin: Option<Date>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct StoreInformeImpresora {
    #[validate(required)]
    pub fecha_informe: Date,
    #[validate(required, max_length(150))]
    pub tecnico_nombre: String,
    #[validate(
        required,
        one_of(["Atasco de Papel", "Mantenimiento", "Falla", "Revisión", "Otro"])
    )]
    pub tipo_informe: String,
    #[validate(required)]
    pub incidencias: String,
    #[serde(default)]
    #[validate(max_items(50), each(max_length(500)))]
    pub procedimientos: Vec<String>,
    pub descripcion_problema: Option<String>,
    pub diagnostico: Option<String>,
    pub acciones_realizadas: Option<String>,
    pub contador_copias: Option<u32>,
    #[validate(image, max_kilobytes(5120))]
    pub imagen_01: Option<UploadedFile>,
    #[validate(max_length(255))]
    pub imagen_01_caption: Option<String>,
    #[validate(image, max_kilobytes(5120))]
    pub imagen_02: Option<UploadedFile>,
    #[validate(max_length(255))]
    pub imagen_02_caption: Option<String>,
    pub recomendaciones: Option<String>,
    #[validate(required, one_of(["OPTIMO", "BUENO", "REGULAR", "DEFICIENTE"]))]
    pub estado_equipo: String,
    #[serde(default)]
    pub en_garantia: bool,
    pub observaciones: Option<String>,
}

pub async fn index(
    _user: Authenticated<User>,
    Query(filters): Query<InformeImpresoraFilters>,
) -> laravel::Result<Page> {
    let mut query = InformeImpresora::query().with(InformeImpresora::impresora.with((
        Impresora::marca,
        Impresora::modelo,
        Impresora::oficina.with(Oficina::agencia),
    )));

    if let Some(imp_id) = filters.impresora_id {
        query = query.filter(InformeImpresora::impresora_id.eq(imp_id));
    }

    if let Some(tipo) = filters.tipo_informe.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(InformeImpresora::tipo_informe.eq(tipo));
    }

    if let (Some(inicio), Some(fin)) = (filters.fecha_inicio, filters.fecha_fin) {
        query = query.filter(InformeImpresora::fecha_informe.between(inicio, fin));
    }

    let informes = query
        .order_by(InformeImpresora::fecha_informe.desc())
        .order_by(InformeImpresora::id.desc())
        .paginate(15)
        .await?
        .appends(&filters);

    let impresoras = Impresora::query()
        .with((Impresora::marca, Impresora::modelo))
        .order_by(Impresora::serie_impresora)
        .get()
        .await?;

    Ok(inertia::render(
        "Reports/InformesImpresora",
        props! {
            informes,
            impresoras,
            filters,
            tipos_informe => TIPOS_INFORME_IMPRESORA,
            estados_equipo => ESTADOS_INFORME_EQUIPO,
        },
    ))
}

pub async fn create(Authenticated(user): Authenticated<User>, mut impresora: Impresora) -> laravel::Result<Page> {
    impresora
        .load((
            Impresora::oficina.with(Oficina::agencia),
            Impresora::marca,
            Impresora::modelo,
            Impresora::responsable,
        ))
        .await?;

    Ok(inertia::render(
        "Reports/InformeImpresoraCreate",
        props! {
            impresora,
            tecnico_default => user.name,
            hoy => laravel::time::today(),
            tipos_informe => TIPOS_INFORME_IMPRESORA,
            estados_equipo => ESTADOS_INFORME_EQUIPO,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    impresora: Impresora,
    Valid(form): Valid<StoreInformeImpresora>,
) -> laravel::Result<Redirect> {
    let pasos: Vec<String> = form
        .procedimientos
        .into_iter()
        .map(|p| p.trim().to_string())
        .filter(|p| !p.is_empty())
        .collect();

    let procedimientos = if pasos.is_empty() { None } else { Some(DbJson(pasos)) };

    let imagen_01_path = if let Some(file) = form.imagen_01 {
        Some(file.store("informes/impresoras").disk("public").await?)
    } else {
        None
    };

    let imagen_02_path = if let Some(file) = form.imagen_02 {
        Some(file.store("informes/impresoras").disk("public").await?)
    } else {
        None
    };

    let informe = create!(InformeImpresora {
        impresora_id: impresora.id,
        fecha_informe: form.fecha_informe,
        tecnico_nombre: form.tecnico_nombre,
        tecnico_id: user.id,
        tipo_informe: form.tipo_informe,
        incidencias: form.incidencias,
        procedimientos,
        descripcion_problema: form.descripcion_problema,
        diagnostico: form.diagnostico,
        acciones_realizadas: form.acciones_realizadas,
        contador_copias: form.contador_copias,
        imagen_01_path,
        imagen_01_caption: form.imagen_01_caption,
        imagen_02_path,
        imagen_02_caption: form.imagen_02_caption,
        recomendaciones: form.recomendaciones,
        estado_equipo: form.estado_equipo,
        en_garantia: form.en_garantia,
        observaciones: form.observaciones,
    })
    .await?;

    inertia::flash("toast", "Informe técnico registrado correctamente.")?;

    Ok(redirect!(show, &informe))
}

pub async fn show(_user: Authenticated<User>, mut informe_impresora: InformeImpresora) -> laravel::Result<Page> {
    informe_impresora
        .load(InformeImpresora::impresora.with((
            Impresora::oficina.with(Oficina::agencia),
            Impresora::responsable,
            Impresora::marca,
            Impresora::modelo,
        )))
        .await?;

    Ok(inertia::render(
        "Reports/InformeImpresoraShow",
        props! { informe => informe_impresora },
    ))
}

pub async fn destroy(_user: Authenticated<User>, informe_impresora: InformeImpresora) -> laravel::Result<Redirect> {
    if let Some(path) = &informe_impresora.imagen_01_path {
        let _ = storage::disk("public")?.delete(path).await;
    }
    if let Some(path) = &informe_impresora.imagen_02_path {
        let _ = storage::disk("public")?.delete(path).await;
    }

    informe_impresora.delete().await?;
    inertia::flash("toast", "Informe eliminado correctamente.")?;

    Ok(redirect!(index))
}
