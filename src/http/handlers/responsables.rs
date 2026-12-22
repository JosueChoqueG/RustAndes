use std::collections::BTreeSet;

use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{
    Agencia, CARGOS_COMUNES, Computadora, Contabillete, Impresora, Modelo, Oficina, Responsable, User,
};

#[laravel::query]
#[derive(Serialize)]
pub struct ResponsableFilters {
    pub search: Option<String>,
    pub oficina_id: Option<u64>,
    pub cargo: Option<String>,
}

#[laravel::input(fills = Responsable)]
#[validate(authenticated)]
pub struct ResponsableInput {
    #[validate(max_length(20))]
    pub dni: Option<String>,
    #[validate(required, max_length(100))]
    pub nombre_responsable: String,
    #[validate(max_length(150))]
    pub cargo: Option<String>,
    #[validate(exists(Oficina::id))]
    pub oficina_id: Option<u64>,
}

pub async fn index(_user: Authenticated<User>, Query(filters): Query<ResponsableFilters>) -> laravel::Result<Page> {
    let mut query = Responsable::query().with(Responsable::oficina.with(Oficina::agencia));

    if let Some(search) = filters.search.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
        let matching_oficinas = Oficina::query()
            .filter(
                Oficina::nombre_oficina.contains(search)
                    | Oficina::agencia.exists_where(Agencia::nombre_agencia.contains(search)),
            )
            .select_column(Oficina::id);

        query = query.filter(
            Responsable::dni.contains(search)
                | Responsable::nombre_responsable.contains(search)
                | Responsable::cargo.contains(search)
                | Responsable::oficina_id.is_in(matching_oficinas),
        );
    }

    if let Some(oficina_id) = filters.oficina_id {
        query = query.filter(Responsable::oficina_id.eq(oficina_id));
    }

    if let Some(cargo) = filters.cargo.as_deref().filter(|c| !c.is_empty()) {
        query = query.filter(Responsable::cargo.eq(cargo));
    }

    let responsables = query
        .order_by(Responsable::nombre_responsable)
        .order_by(Responsable::id)
        .paginate(25)
        .await?
        .appends(&filters);

    let oficinas = Oficina::query()
        .with(Oficina::agencia)
        .order_by(Oficina::nombre_oficina)
        .get()
        .await?;

    let mut cargos_set: BTreeSet<String> = CARGOS_COMUNES.iter().map(|s| (*s).to_string()).collect();
    for c in Responsable::query()
        .filter(Responsable::cargo.is_not_null())
        .pluck(Responsable::cargo)
        .await?
        .into_iter()
        .flatten()
    {
        if !c.trim().is_empty() {
            cargos_set.insert(c);
        }
    }
    let cargos: Vec<String> = cargos_set.into_iter().collect();

    Ok(inertia::render(
        "Catalogs/Responsables",
        props! {
            responsables,
            oficinas,
            cargos,
            filters,
        },
    ))
}

pub async fn show(_user: Authenticated<User>, mut responsable: Responsable) -> laravel::Result<Page> {
    responsable
        .load((
            Responsable::oficina.with(Oficina::agencia),
            Responsable::computadoras.with((
                Computadora::modelo.with(Modelo::marca),
                Computadora::tipo_equipo,
                Computadora::oficina,
            )),
            Responsable::impresoras.with((Impresora::marca, Impresora::modelo, Impresora::oficina)),
            Responsable::contabilletes.with((Contabillete::marca, Contabillete::modelo, Contabillete::oficina)),
        ))
        .await?;

    Ok(inertia::render("Catalogs/ResponsableShow", props! { responsable }))
}

pub async fn store(Valid(form): Valid<ResponsableInput>) -> laravel::Result<Redirect> {
    create!(Responsable { ..form }).await?;
    inertia::flash("toast", "Responsable registrado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(mut responsable: Responsable, Valid(form): Valid<ResponsableInput>) -> laravel::Result<Redirect> {
    update!(responsable { ..form }).await?;
    inertia::flash("toast", "Responsable actualizado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, responsable: Responsable) -> laravel::Result<Redirect> {
    responsable.delete().await?;
    inertia::flash("toast", "Responsable eliminado correctamente.")?;

    Ok(redirect!(index))
}
