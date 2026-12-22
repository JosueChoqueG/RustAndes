use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{Marca, User};

#[laravel::input(fills = Marca)]
#[validate(authenticated)]
pub struct StoreMarca {
    #[transform(uppercase)]
    #[validate(required, max_length(50), unique(Marca::nombre_marca))]
    pub nombre_marca: String,
}

#[laravel::input(fills = Marca)]
#[validate(authenticated)]
pub struct UpdateMarca {
    #[transform(uppercase)]
    #[validate(required, max_length(50), unique(Marca::nombre_marca, ignore = route))]
    pub nombre_marca: String,
}

pub async fn index(_user: Authenticated<User>) -> laravel::Result<Page> {
    let marcas = Marca::query().order_by(Marca::nombre_marca).get().await?;

    Ok(inertia::render("Catalogs/Marcas", props! { marcas }))
}

pub async fn store(Valid(form): Valid<StoreMarca>) -> laravel::Result<Redirect> {
    create!(Marca { ..form }).await?;
    inertia::flash("toast", "Marca creada correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(mut marca: Marca, Valid(form): Valid<UpdateMarca>) -> laravel::Result<Redirect> {
    update!(marca { ..form }).await?;
    inertia::flash("toast", "Marca actualizada correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, marca: Marca) -> laravel::Result<Redirect> {
    marca.delete().await?;
    inertia::flash("toast", "Marca eliminada correctamente.")?;

    Ok(redirect!(index))
}
