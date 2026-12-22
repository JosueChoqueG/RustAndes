use laravel::db::Builder;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Agencia, Oficina, ServicioInternet, TIPOS_INSTALACION_INTERNET, User};

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct ServicioInternetFilters {
    pub search: Option<String>,
    pub q: Option<String>,
    pub oficina_id: Option<u64>,
    pub agencia_id: Option<u64>,
    pub tipo_instalacion: Option<String>,
}

impl ServicioInternetFilters {
    pub fn term(&self) -> Option<&str> {
        self.q
            .as_deref()
            .or(self.search.as_deref())
            .map(str::trim)
            .filter(|s| !s.is_empty())
    }
}

#[laravel::input(fills = ServicioInternet)]
#[validate(authenticated)]
pub struct ServicioInternetInput {
    #[validate(required, exists(Oficina::id))]
    pub oficina_id: u64,
    pub direccion: Option<String>,
    #[validate(max_length(100))]
    pub coordenada: Option<String>,
    #[validate(required, max_length(50))]
    pub megas_contratado: String,
    #[validate(required, one_of(["Fibra óptica", "Radioenlace", "RPC", "Starlink"]))]
    pub tipo_instalacion: String,
    #[validate(required, max_length(100))]
    pub nombre_proveedor: String,
    #[validate(max_length(15))]
    pub telefono_proveedor: Option<String>,
    #[validate(max_length(100))]
    pub contrasena_router: Option<String>,
    #[validate(max_length(100))]
    pub nombre_wifi: Option<String>,
    #[validate(max_length(100))]
    pub contrasena_wifi: Option<String>,
    #[validate(max_length(45))]
    pub direccion_ip: Option<String>,
}

pub fn apply_filters(
    mut query: Builder<ServicioInternet>,
    filters: &ServicioInternetFilters,
) -> Builder<ServicioInternet> {
    if let Some(term) = filters.term() {
        let oficina_ids = Oficina::query()
            .filter(
                Oficina::nombre_oficina.contains(term)
                    | Oficina::agencia.exists_where(Agencia::nombre_agencia.contains(term)),
            )
            .select_column(Oficina::id);

        query = query.filter(
            ServicioInternet::nombre_proveedor.contains(term)
                | ServicioInternet::telefono_proveedor.contains(term)
                | ServicioInternet::megas_contratado.contains(term)
                | ServicioInternet::direccion_ip.contains(term)
                | ServicioInternet::nombre_wifi.contains(term)
                | ServicioInternet::tipo_instalacion.contains(term)
                | ServicioInternet::oficina_id.is_in(oficina_ids),
        );
    }

    if let Some(oficina_id) = filters.oficina_id {
        query = query.filter(ServicioInternet::oficina_id.eq(oficina_id));
    }

    if let Some(agencia_id) = filters.agencia_id {
        let oficinas_agencia = Oficina::query()
            .filter(Oficina::agencia_id.eq(agencia_id))
            .select_column(Oficina::id);
        query = query.filter(ServicioInternet::oficina_id.is_in(oficinas_agencia));
    }

    if let Some(tipo) = filters.tipo_instalacion.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(ServicioInternet::tipo_instalacion.eq(tipo));
    }

    query
}

pub async fn index(
    _user: Authenticated<User>,
    Query(filters): Query<ServicioInternetFilters>,
) -> laravel::Result<Page> {
    let base = ServicioInternet::query().with(ServicioInternet::oficina.with(Oficina::agencia));

    let servicios = apply_filters(base, &filters)
        .order_by(ServicioInternet::id.desc())
        .paginate(15)
        .await?
        .appends(&filters);

    let oficinas = Oficina::query()
        .with(Oficina::agencia)
        .order_by(Oficina::nombre_oficina)
        .get()
        .await?;
    let agencias = Agencia::query().order_by(Agencia::nombre_agencia).get().await?;

    Ok(inertia::render(
        "Connectivity/ServiciosInternet",
        props! {
            servicios,
            oficinas,
            agencias,
            filters,
            tipos_instalacion => TIPOS_INSTALACION_INTERNET,
        },
    ))
}

pub async fn store(Valid(form): Valid<ServicioInternetInput>) -> laravel::Result<Redirect> {
    create!(ServicioInternet { ..form }).await?;
    inertia::flash("toast", "Servicio de internet registrado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(
    mut servicio_internet: ServicioInternet,
    Valid(form): Valid<ServicioInternetInput>,
) -> laravel::Result<Redirect> {
    update!(servicio_internet { ..form }).await?;
    inertia::flash("toast", "Servicio de internet actualizado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, servicio_internet: ServicioInternet) -> laravel::Result<Redirect> {
    servicio_internet.delete().await?;
    inertia::flash("toast", "Servicio de internet eliminado correctamente.")?;

    Ok(redirect!(index))
}
