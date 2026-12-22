use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{Agencia, Oficina, User};

#[laravel::input(fills = Oficina)]
#[validate(authenticated)]
pub struct OficinaInput {
    #[validate(required, max_length(100))]
    pub nombre_oficina: String,
    #[validate(required, exists(Agencia::id))]
    pub agencia_id: u64,
}

pub async fn index(_user: Authenticated<User>) -> laravel::Result<Page> {
    let oficinas = Oficina::query()
        .with(Oficina::agencia)
        .order_by(Oficina::nombre_oficina)
        .get()
        .await?;
    let agencias = Agencia::query().order_by(Agencia::nombre_agencia).get().await?;

    Ok(inertia::render("Catalogs/Oficinas", props! { oficinas, agencias }))
}

pub async fn store(Valid(form): Valid<OficinaInput>) -> laravel::Result<Redirect> {
    create!(Oficina { ..form }).await?;
    inertia::flash("toast", "Oficina creada correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(mut oficina: Oficina, Valid(form): Valid<OficinaInput>) -> laravel::Result<Redirect> {
    update!(oficina { ..form }).await?;
    inertia::flash("toast", "Oficina actualizada correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, oficina: Oficina) -> laravel::Result<Redirect> {
    oficina.delete().await?;
    inertia::flash("toast", "Oficina eliminada correctamente.")?;

    Ok(redirect!(index))
}
