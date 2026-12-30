use laravel::db::Builder;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::Dates;
use laravel::time::civil::Date;
use serde::Serialize;

use crate::actions::mantenimientos;
use crate::http::handlers::impresoras::resolve_marca_modelo;
use crate::models::{
    Agencia, Contabillete, ESTADOS_ACTIVO, Mantenimiento, Marca, Modelo, Oficina, Responsable, TIPOS_MANTENIMIENTO,
    User,
};

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct ContabilleteFilters {
    pub search: Option<String>,
    pub serie: Option<String>,
    pub q: Option<String>,
    pub oficina_id: Option<u64>,
    pub agencia_id: Option<u64>,
    pub estado_contabilletes: Option<String>,
}

impl ContabilleteFilters {
    pub fn term(&self) -> Option<&str> {
        self.q
            .as_deref()
            .or(self.search.as_deref())
            .or(self.serie.as_deref())
            .map(str::trim)
            .filter(|s| !s.is_empty())
    }
}

#[laravel::input(fills = Contabillete)]
#[validate(authenticated)]
pub struct StoreContabillete {
    #[validate(required, exists(Oficina::id))]
    pub oficina_id: u64,
    #[validate(required, max_length(50))]
    pub tipo_contabilletes: String,
    #[validate(exists(Marca::id))]
    pub marca_id: Option<u64>,
    #[validate(exists(Modelo::id))]
    pub modelo_id: Option<u64>,
    #[fill(skip)]
    #[validate(max_length(50))]
    pub marca_contabilletes: Option<String>,
    #[fill(skip)]
    #[validate(max_length(50))]
    pub modelo_contabilletes: Option<String>,
    #[validate(required, max_length(50), unique(Contabillete::serie_contabilletes))]
    pub serie_contabilletes: String,
    #[validate(exists(Responsable::id))]
    pub responsable_id: Option<u64>,
    #[validate(one_of([
        "Operativo",
        "Operativo con Observacion",
        "En mantenimiento",
        "Fuera de servicio",
        "Baja",
    ]))]
    pub estado_contabilletes: Option<String>,
    pub fecha_adquisicion: Option<Date>,
    #[validate(max_length(15))]
    pub velocidad_contabilletes: Option<String>,
    pub capacidad_tolva: Option<u32>,
    pub capacidad_bandeja: Option<u32>,
    #[validate(max_length(50))]
    pub tipo_deteccion: Option<String>,
    #[validate(max_length(50))]
    pub pantalla_contabilletes: Option<String>,
}

#[laravel::input(fills = Contabillete)]
#[validate(authenticated)]
pub struct UpdateContabillete {
    #[validate(required, exists(Oficina::id))]
    pub oficina_id: u64,
    #[validate(required, max_length(50))]
    pub tipo_contabilletes: String,
    #[validate(exists(Marca::id))]
    pub marca_id: Option<u64>,
    #[validate(exists(Modelo::id))]
    pub modelo_id: Option<u64>,
    #[fill(skip)]
    #[validate(max_length(50))]
    pub marca_contabilletes: Option<String>,
    #[fill(skip)]
    #[validate(max_length(50))]
    pub modelo_contabilletes: Option<String>,
    #[validate(required, max_length(50), unique(Contabillete::serie_contabilletes, ignore = route))]
    pub serie_contabilletes: String,
    #[validate(exists(Responsable::id))]
    pub responsable_id: Option<u64>,
    #[validate(one_of([
        "Operativo",
        "Operativo con Observacion",
        "En mantenimiento",
        "Fuera de servicio",
        "Baja",
    ]))]
    pub estado_contabilletes: Option<String>,
    pub fecha_adquisicion: Option<Date>,
    #[validate(max_length(15))]
    pub velocidad_contabilletes: Option<String>,
    pub capacidad_tolva: Option<u32>,
    pub capacidad_bandeja: Option<u32>,
    #[validate(max_length(50))]
    pub tipo_deteccion: Option<String>,
    #[validate(max_length(50))]
    pub pantalla_contabilletes: Option<String>,
}

pub fn apply_filters(mut query: Builder<Contabillete>, filters: &ContabilleteFilters) -> Builder<Contabillete> {
    if let Some(raw_term) = filters.term() {
        for word in raw_term.split_whitespace() {
            let marca_ids = Marca::query()
                .filter(Marca::nombre_marca.contains(word))
                .select_column(Marca::id);
            let modelo_ids = Modelo::query()
                .filter(Modelo::nombre_modelo.contains(word))
                .select_column(Modelo::id);
            let resp_ids = Responsable::query()
                .filter(Responsable::nombre_responsable.contains(word))
                .select_column(Responsable::id);
            let oficina_ids = Oficina::query()
                .filter(Oficina::nombre_oficina.contains(word))
                .select_column(Oficina::id);

            query = query.filter(
                Contabillete::serie_contabilletes.contains(word)
                    | Contabillete::tipo_contabilletes.contains(word)
                    | Contabillete::tipo_deteccion.contains(word)
                    | Contabillete::pantalla_contabilletes.contains(word)
                    | Contabillete::marca_id.is_in(marca_ids)
                    | Contabillete::modelo_id.is_in(modelo_ids)
                    | Contabillete::responsable_id.is_in(resp_ids)
                    | Contabillete::oficina_id.is_in(oficina_ids),
            );
        }
    }

    if let Some(oficina_id) = filters.oficina_id {
        query = query.filter(Contabillete::oficina_id.eq(oficina_id));
    }

    if let Some(agencia_id) = filters.agencia_id {
        let oficinas_agencia = Oficina::query()
            .filter(Oficina::agencia_id.eq(agencia_id))
            .select_column(Oficina::id);
        query = query.filter(Contabillete::oficina_id.is_in(oficinas_agencia));
    }

    if let Some(estado) = filters.estado_contabilletes.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(Contabillete::estado_contabilletes.eq(estado));
    }

    query
}

pub async fn index(_user: Authenticated<User>, Query(filters): Query<ContabilleteFilters>) -> laravel::Result<Page> {
    let base = Contabillete::query().with((
        Contabillete::oficina.with(Oficina::agencia),
        Contabillete::responsable,
        Contabillete::marca,
        Contabillete::modelo,
    ));

    let contabilletes = apply_filters(base, &filters)
        .order_by(Contabillete::id.desc())
        .paginate(15)
        .await?
        .appends(&filters);

    let cont_ids = contabilletes.items().iter().map(|c| c.id).collect();
    let mantenimientos_map = mantenimientos::grouped_for("contabillete", cont_ids).await?;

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
        "Assets/Contabilletes",
        props! {
            contabilletes,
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
            estados => ESTADOS_ACTIVO,
        },
    ))
}

pub async fn store(Valid(mut form): Valid<StoreContabillete>) -> laravel::Result<Redirect> {
    let (marca_id, modelo_id) = resolve_marca_modelo(
        form.marca_id,
        form.marca_contabilletes.as_deref(),
        form.modelo_id,
        form.modelo_contabilletes.as_deref(),
    )
    .await?;
    form.marca_id = marca_id;
    form.modelo_id = modelo_id;

    create!(Contabillete { ..&form }).await?;
    inertia::flash("toast", "Contadora de billetes registrada correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(
    mut contabillete: Contabillete,
    Valid(mut form): Valid<UpdateContabillete>,
) -> laravel::Result<Redirect> {
    let (marca_id, modelo_id) = resolve_marca_modelo(
        form.marca_id,
        form.marca_contabilletes.as_deref(),
        form.modelo_id,
        form.modelo_contabilletes.as_deref(),
    )
    .await?;
    form.marca_id = marca_id;
    form.modelo_id = modelo_id;

    update!(contabillete { ..&form }).await?;
    inertia::flash("toast", "Contadora de billetes actualizada correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, contabillete: Contabillete) -> laravel::Result<Redirect> {
    let has_mants = Mantenimiento::query()
        .filter(Mantenimiento::mantenible_type.eq("contabillete") & Mantenimiento::mantenible_id.eq(contabillete.id))
        .exists()
        .await?;

    if has_mants {
        inertia::flash(
            "error",
            "No se puede eliminar la contadora de billetes porque tiene mantenimientos asociados.",
        )?;
        return Ok(redirect!(index));
    }

    contabillete.delete().await?;
    inertia::flash("toast", "Contadora de billetes eliminada correctamente.")?;

    Ok(redirect!(index))
}
