use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{BitacoraCambio, User};

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct BitacoraFilters {
    pub modelo_type: Option<String>,
    pub accion: Option<String>,
}

pub async fn index(_user: Authenticated<User>, Query(filters): Query<BitacoraFilters>) -> laravel::Result<Page> {
    let mut query = BitacoraCambio::query().with(BitacoraCambio::user);

    if let Some(m) = filters.modelo_type.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(BitacoraCambio::modelo_type.eq(m));
    }

    if let Some(a) = filters.accion.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(BitacoraCambio::accion.eq(a));
    }

    let registros = query
        .order_by(BitacoraCambio::id.desc())
        .paginate(25)
        .await?
        .appends(&filters);

    Ok(inertia::render("Operations/Bitacora", props! { registros, filters }))
}
