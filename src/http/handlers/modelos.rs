use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{Marca, Modelo, User};

#[laravel::input(fills = Modelo)]
#[validate(authenticated)]
pub struct ModeloInput {
    #[validate(required, max_length(100))]
    pub nombre_modelo: String,
    #[validate(required, exists(Marca::id))]
    pub marca_id: u64,
}

pub async fn index(_user: Authenticated<User>) -> laravel::Result<Page> {
    let modelos = Modelo::query()
        .with(Modelo::marca)
        .order_by(Modelo::nombre_modelo)
        .get()
        .await?;
    let marcas = Marca::query().order_by(Marca::nombre_marca).get().await?;

    Ok(inertia::render("Catalogs/Modelos", props! { modelos, marcas }))
}

pub async fn store(Valid(form): Valid<ModeloInput>) -> laravel::Result<Redirect> {
    let dup = Modelo::query()
        .filter(Modelo::nombre_modelo.eq(&form.nombre_modelo) & Modelo::marca_id.eq(form.marca_id))
        .exists()
        .await?;
    if dup {
        invalid!(nombre_modelo => "Ya existe este modelo para la marca seleccionada.");
    }

    create!(Modelo { ..form }).await?;
    inertia::flash("toast", "Modelo creado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(mut modelo: Modelo, Valid(form): Valid<ModeloInput>) -> laravel::Result<Redirect> {
    let dup = Modelo::query()
        .filter(
            Modelo::nombre_modelo.eq(&form.nombre_modelo)
                & Modelo::marca_id.eq(form.marca_id)
                & Modelo::id.ne(modelo.id),
        )
        .exists()
        .await?;
    if dup {
        invalid!(nombre_modelo => "Ya existe este modelo para la marca seleccionada.");
    }

    update!(modelo { ..form }).await?;
    inertia::flash("toast", "Modelo actualizado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, modelo: Modelo) -> laravel::Result<Redirect> {
    modelo.delete().await?;
    inertia::flash("toast", "Modelo eliminado correctamente.")?;

    Ok(redirect!(index))
}
