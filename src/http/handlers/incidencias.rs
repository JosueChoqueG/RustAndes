use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{
    Agencia, ESTADOS_INCIDENCIA, Incidencia, Modulo, Oficina, PRIORIDADES_INCIDENCIA, TipoIncidencia, User,
};

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct IncidenciaFilters {
    pub search: Option<String>,
    pub estado: Option<String>,
    pub prioridad: Option<String>,
    pub agencia_id: Option<u64>,
}

#[laravel::input(fills = Incidencia)]
#[validate(authenticated)]
pub struct IncidenciaInput {
    #[validate(max_length(255))]
    pub tipo: Option<String>,
    #[validate(max_length(255))]
    pub modulo: Option<String>,
    #[validate(required, max_length(255))]
    pub problema: String,
    pub descripcion: Option<String>,
    pub solucion: Option<String>,
    #[validate(max_length(255))]
    pub usuario_afectado: Option<String>,
    #[validate(exists(Agencia::id))]
    pub agencia_id: Option<u64>,
    #[validate(exists(Oficina::id))]
    pub oficina_id: Option<u64>,
    #[validate(one_of(["Alta", "Media", "Baja"]))]
    pub prioridad: Option<String>,
    #[validate(required, one_of(["Pendiente", "Derivado", "Atendido"]))]
    pub estado: String,
}

pub async fn index(_user: Authenticated<User>, Query(filters): Query<IncidenciaFilters>) -> laravel::Result<Page> {
    let mut query = Incidencia::query().with((Incidencia::tecnico, Incidencia::agencia_rel, Incidencia::oficina_rel));

    if let Some(s) = filters.search.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
        query = query.filter(
            Incidencia::problema.contains(s)
                | Incidencia::descripcion.contains(s)
                | Incidencia::usuario_afectado.contains(s)
                | Incidencia::modulo.contains(s)
                | Incidencia::agencia.contains(s),
        );
    }

    if let Some(estado) = filters.estado.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(Incidencia::estado.eq(estado));
    }

    if let Some(prioridad) = filters.prioridad.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(Incidencia::prioridad.eq(prioridad));
    }

    if let Some(agencia_id) = filters.agencia_id {
        query = query.filter(Incidencia::agencia_id.eq(agencia_id));
    }

    let incidencias = query
        .order_by(Incidencia::id.desc())
        .paginate(15)
        .await?
        .appends(&filters);

    let agencias = Agencia::query().order_by(Agencia::nombre_agencia).get().await?;
    let oficinas = Oficina::query()
        .with(Oficina::agencia)
        .order_by(Oficina::nombre_oficina)
        .get()
        .await?;
    let tipos_catalogo = TipoIncidencia::query().order_by(TipoIncidencia::nombre).get().await?;
    let modulos_catalogo = Modulo::query().order_by(Modulo::nombre).get().await?;

    Ok(inertia::render(
        "Operations/Incidencias",
        props! {
            incidencias,
            agencias,
            oficinas,
            tipos_catalogo,
            modulos_catalogo,
            filters,
            estados => ESTADOS_INCIDENCIA,
            prioridades => PRIORIDADES_INCIDENCIA,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<IncidenciaInput>,
) -> laravel::Result<Redirect> {
    create!(Incidencia {
        atendido_por: user.id,
        ..form
    })
    .await?;
    inertia::flash("toast", "Incidencia registrada correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(mut incidencia: Incidencia, Valid(form): Valid<IncidenciaInput>) -> laravel::Result<Redirect> {
    update!(incidencia { ..form }).await?;
    inertia::flash("toast", "Incidencia actualizada correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, incidencia: Incidencia) -> laravel::Result<Redirect> {
    incidencia.delete().await?;
    inertia::flash("toast", "Incidencia eliminada correctamente.")?;

    Ok(redirect!(index))
}
