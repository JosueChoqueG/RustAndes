use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{Agencia, User};

#[laravel::input(fills = Agencia)]
#[validate(authenticated)]
pub struct StoreAgencia {
    #[validate(required, max_length(20), unique(Agencia::codigo_agencia))]
    pub codigo_agencia: String,
    #[validate(required, max_length(100))]
    pub nombre_agencia: String,
}

#[laravel::input(fills = Agencia)]
#[validate(authenticated)]
pub struct UpdateAgencia {
    #[validate(required, max_length(20), unique(Agencia::codigo_agencia, ignore = route))]
    pub codigo_agencia: String,
    #[validate(required, max_length(100))]
    pub nombre_agencia: String,
}

pub async fn index(_user: Authenticated<User>) -> laravel::Result<Page> {
    let agencias = Agencia::query().order_by(Agencia::codigo_agencia).get().await?;

    Ok(inertia::render("Catalogs/Agencias", props! { agencias }))
}

pub async fn store(Valid(form): Valid<StoreAgencia>) -> laravel::Result<Redirect> {
    create!(Agencia { ..form }).await?;
    inertia::flash("toast", "Agencia creada correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(mut agencia: Agencia, Valid(form): Valid<UpdateAgencia>) -> laravel::Result<Redirect> {
    update!(agencia { ..form }).await?;
    inertia::flash("toast", "Agencia actualizada correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, agencia: Agencia) -> laravel::Result<Redirect> {
    agencia.delete().await?;
    inertia::flash("toast", "Agencia eliminada correctamente.")?;

    Ok(redirect!(index))
}
