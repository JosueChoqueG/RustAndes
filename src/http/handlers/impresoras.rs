use laravel::db::Builder;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::Dates;
use laravel::time::civil::Date;
use serde::Serialize;

use crate::actions::mantenimientos;
use crate::models::{
    Agencia, ESTADOS_ACTIVO, ESTADOS_INFORME_EQUIPO, Impresora, Mantenimiento, Marca, Modelo, Oficina, Responsable,
    TIPOS_CONEXION_IMPRESORA, TIPOS_INFORME_IMPRESORA, TIPOS_MANTENIMIENTO, User,
};

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct ImpresoraFilters {
    pub search: Option<String>,
    pub serie: Option<String>,
    pub q: Option<String>,
    pub oficina_id: Option<u64>,
    pub agencia_id: Option<u64>,
    pub estado_impresora: Option<String>,
}

impl ImpresoraFilters {
    pub fn term(&self) -> Option<&str> {
        self.q
            .as_deref()
            .or(self.search.as_deref())
            .or(self.serie.as_deref())
            .map(str::trim)
            .filter(|s| !s.is_empty())
    }
}

#[laravel::input(fills = Impresora)]
#[validate(authenticated)]
pub struct StoreImpresora {
    #[validate(required, exists(Oficina::id))]
    pub oficina_id: u64,
    #[validate(required, max_length(50))]
    pub tipo_impresora: String,
    #[validate(exists(Marca::id))]
    pub marca_id: Option<u64>,
    #[validate(exists(Modelo::id))]
    pub modelo_id: Option<u64>,
    #[fill(skip)]
    #[validate(max_length(50))]
    pub marca_impresora: Option<String>,
    #[fill(skip)]
    #[validate(max_length(100))]
    pub modelo_impresora: Option<String>,
    #[validate(required, max_length(20), unique(Impresora::serie_impresora))]
    pub serie_impresora: String,
    #[validate(exists(Responsable::id))]
    pub responsable_id: Option<u64>,
    #[validate(one_of([
        "USB",
        "WIFI",
        "ETHERNET",
        "WIFI-DIRECT",
        "SERIAL",
        "WI-FI",
        "BLUETOOTH",
    ]))]
    pub tipo_conexion: Option<String>,
    #[validate(max_length(45))]
    pub direccion_ip: Option<String>,
    #[validate(max_length(50))]
    pub nombre_host: Option<String>,
    #[validate(one_of([
        "Operativo",
        "Operativo con Observacion",
        "En mantenimiento",
        "Fuera de servicio",
        "Baja",
    ]))]
    pub estado_impresora: Option<String>,
    pub fecha_adquisicion: Option<Date>,
    #[validate(max_length(15))]
    pub velocidad_impresion: Option<String>,
    #[validate(max_length(20))]
    pub modelo_consumible: Option<String>,
    #[validate(max_length(20))]
    pub tipo_consumible: Option<String>,
    pub cantidad_impresion: Option<i32>,
    pub capacidad_impresion: Option<i32>,
    pub cantidad_escaneo: Option<i32>,
    #[fill(skip)]
    pub cantidad_mantenimientos: Option<u32>,
    #[fill(skip)]
    pub cantidad_fallos: Option<u32>,
}

#[laravel::input(fills = Impresora)]
#[validate(authenticated)]
pub struct UpdateImpresora {
    #[validate(required, exists(Oficina::id))]
    pub oficina_id: u64,
    #[validate(required, max_length(50))]
    pub tipo_impresora: String,
    #[validate(exists(Marca::id))]
    pub marca_id: Option<u64>,
    #[validate(exists(Modelo::id))]
    pub modelo_id: Option<u64>,
    #[fill(skip)]
    #[validate(max_length(50))]
    pub marca_impresora: Option<String>,
    #[fill(skip)]
    #[validate(max_length(100))]
    pub modelo_impresora: Option<String>,
    #[validate(required, max_length(20), unique(Impresora::serie_impresora, ignore = route))]
    pub serie_impresora: String,
    #[validate(exists(Responsable::id))]
    pub responsable_id: Option<u64>,
    #[validate(one_of([
        "USB",
        "WIFI",
        "ETHERNET",
        "WIFI-DIRECT",
        "SERIAL",
        "WI-FI",
        "BLUETOOTH",
    ]))]
    pub tipo_conexion: Option<String>,
    #[validate(max_length(45))]
    pub direccion_ip: Option<String>,
    #[validate(max_length(50))]
    pub nombre_host: Option<String>,
    #[validate(one_of([
        "Operativo",
        "Operativo con Observacion",
        "En mantenimiento",
        "Fuera de servicio",
        "Baja",
    ]))]
    pub estado_impresora: Option<String>,
    pub fecha_adquisicion: Option<Date>,
    #[validate(max_length(15))]
    pub velocidad_impresion: Option<String>,
    #[validate(max_length(20))]
    pub modelo_consumible: Option<String>,
    #[validate(max_length(20))]
    pub tipo_consumible: Option<String>,
    pub cantidad_impresion: Option<i32>,
    pub capacidad_impresion: Option<i32>,
    pub cantidad_escaneo: Option<i32>,
    #[fill(skip)]
    pub cantidad_mantenimientos: Option<u32>,
    #[fill(skip)]
    pub cantidad_fallos: Option<u32>,
}

pub fn apply_filters(mut query: Builder<Impresora>, filters: &ImpresoraFilters) -> Builder<Impresora> {
    if let Some(term) = filters.term() {
        let marca_ids = Marca::query()
            .filter(Marca::nombre_marca.contains(term))
            .select_column(Marca::id);
        let modelo_ids = Modelo::query()
            .filter(Modelo::nombre_modelo.contains(term))
            .select_column(Modelo::id);
        let resp_ids = Responsable::query()
            .filter(Responsable::nombre_responsable.contains(term))
            .select_column(Responsable::id);
        let oficina_ids = Oficina::query()
            .filter(Oficina::nombre_oficina.contains(term))
            .select_column(Oficina::id);

        query = query.filter(
            Impresora::serie_impresora.contains(term)
                | Impresora::nombre_host.contains(term)
                | Impresora::direccion_ip.contains(term)
                | Impresora::tipo_conexion.contains(term)
                | Impresora::tipo_impresora.contains(term)
                | Impresora::marca_id.is_in(marca_ids)
                | Impresora::modelo_id.is_in(modelo_ids)
                | Impresora::responsable_id.is_in(resp_ids)
                | Impresora::oficina_id.is_in(oficina_ids),
        );
    }

    if let Some(oficina_id) = filters.oficina_id {
        query = query.filter(Impresora::oficina_id.eq(oficina_id));
    }

    if let Some(agencia_id) = filters.agencia_id {
        let oficinas_agencia = Oficina::query()
            .filter(Oficina::agencia_id.eq(agencia_id))
            .select_column(Oficina::id);
        query = query.filter(Impresora::oficina_id.is_in(oficinas_agencia));
    }

    if let Some(estado) = filters.estado_impresora.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(Impresora::estado_impresora.eq(estado));
    }

    query
}

pub async fn index(_user: Authenticated<User>, Query(filters): Query<ImpresoraFilters>) -> laravel::Result<Page> {
    let base = Impresora::query().with((
        Impresora::oficina.with(Oficina::agencia),
        Impresora::responsable,
        Impresora::marca,
        Impresora::modelo,
    ));

    let impresoras = apply_filters(base, &filters)
        .order_by(Impresora::id.desc())
        .paginate(15)
        .await?
        .appends(&filters);

    let imp_ids = impresoras.items().iter().map(|i| i.id).collect();
    let mantenimientos_map = mantenimientos::grouped_for("impresora", imp_ids).await?;

    let agencias = Agencia::query().order_by(Agencia::nombre_agencia).get().await?;
    let oficinas = Oficina::query()
        .with(Oficina::agencia)
        .order_by(Oficina::nombre_oficina)
        .get()
        .await?;
    let responsables = Responsable::query()
        .order_by(Responsable::nombre_responsable)
        .get()
        .await?;
    let marcas = Marca::query().order_by(Marca::nombre_marca).get().await?;
    let modelos = Modelo::query()
        .with(Modelo::marca)
        .order_by(Modelo::nombre_modelo)
        .get()
        .await?;
    let tecnicos = User::query().order_by(User::name).get().await?;
    let hoy = laravel::now().format("%Y-%m-%d");

    Ok(inertia::render(
        "Assets/Impresoras",
        props! {
            impresoras,
            mantenimientos_map,
            filters,
            agencias,
            oficinas,
            responsables,
            marcas,
            modelos,
            tecnicos,
            hoy,
            tipos_mantenimiento => TIPOS_MANTENIMIENTO,
            tipos_informe => TIPOS_INFORME_IMPRESORA,
            estados_informe => ESTADOS_INFORME_EQUIPO,
            estados => ESTADOS_ACTIVO,
            tipos_conexion => TIPOS_CONEXION_IMPRESORA,
        },
    ))
}

pub async fn store(Valid(mut form): Valid<StoreImpresora>) -> laravel::Result<Redirect> {
    let (marca_id, modelo_id) = resolve_marca_modelo(
        form.marca_id,
        form.marca_impresora.as_deref(),
        form.modelo_id,
        form.modelo_impresora.as_deref(),
    )
    .await?;
    form.marca_id = marca_id;
    form.modelo_id = modelo_id;

    let cant_mant = form.cantidad_mantenimientos.unwrap_or(0);
    let cant_fallos = form.cantidad_fallos.unwrap_or(0);

    create!(Impresora {
        cantidad_mantenimientos: cant_mant,
        cantidad_fallos: cant_fallos,
        ..&form
    })
    .await?;
    inertia::flash("toast", "Impresora registrada correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(mut impresora: Impresora, Valid(mut form): Valid<UpdateImpresora>) -> laravel::Result<Redirect> {
    let (marca_id, modelo_id) = resolve_marca_modelo(
        form.marca_id,
        form.marca_impresora.as_deref(),
        form.modelo_id,
        form.modelo_impresora.as_deref(),
    )
    .await?;
    form.marca_id = marca_id;
    form.modelo_id = modelo_id;

    let cant_mant = form
        .cantidad_mantenimientos
        .unwrap_or(impresora.cantidad_mantenimientos);
    let cant_fallos = form.cantidad_fallos.unwrap_or(impresora.cantidad_fallos);

    update!(impresora {
        cantidad_mantenimientos: cant_mant,
        cantidad_fallos: cant_fallos,
        ..&form
    })
    .await?;
    inertia::flash("toast", "Impresora actualizada correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, impresora: Impresora) -> laravel::Result<Redirect> {
    let has_mants = Mantenimiento::query()
        .filter(Mantenimiento::mantenible_type.eq("impresora") & Mantenimiento::mantenible_id.eq(impresora.id))
        .exists()
        .await?;

    if has_mants {
        inertia::flash(
            "error",
            "No se puede eliminar la impresora porque tiene mantenimientos asociados.",
        )?;
        return Ok(redirect!(index));
    }

    impresora.delete().await?;
    inertia::flash("toast", "Impresora eliminada correctamente.")?;

    Ok(redirect!(index))
}

pub async fn resolve_marca_modelo(
    mut marca_id: Option<u64>,
    marca_nombre: Option<&str>,
    mut modelo_id: Option<u64>,
    modelo_nombre: Option<&str>,
) -> laravel::Result<(Option<u64>, Option<u64>)> {
    if marca_id.is_none()
        && let Some(nombre) = marca_nombre.map(str::trim).filter(|s| !s.is_empty())
    {
        let upper = nombre.to_uppercase();
        let marca = Marca::first_or_create(Marca::nombre_marca.eq(&upper), create!(Marca { .. })).await?;
        marca_id = Some(marca.id);
    }

    if modelo_id.is_none()
        && let (Some(m_id), Some(nombre)) = (marca_id, modelo_nombre.map(str::trim).filter(|s| !s.is_empty()))
    {
        let modelo = Modelo::first_or_create(
            Modelo::nombre_modelo.eq(nombre) & Modelo::marca_id.eq(m_id),
            create!(Modelo { .. }),
        )
        .await?;
        modelo_id = Some(modelo.id);
    }

    Ok((marca_id, modelo_id))
}
