use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{TipoEquipo, User};

#[laravel::input(fills = TipoEquipo)]
#[validate(authenticated)]
pub struct StoreTipoEquipo {
    #[validate(required, max_length(50), unique(TipoEquipo::nombre_tipo))]
    pub nombre_tipo: String,
}

#[laravel::input(fills = TipoEquipo)]
#[validate(authenticated)]
pub struct UpdateTipoEquipo {
    #[validate(required, max_length(50), unique(TipoEquipo::nombre_tipo, ignore = route))]
    pub nombre_tipo: String,
}

pub async fn index(_user: Authenticated<User>) -> laravel::Result<Page> {
    let tipoequipos = TipoEquipo::query().order_by(TipoEquipo::nombre_tipo).get().await?;

    Ok(inertia::render("Catalogs/TipoEquipos", props! { tipoequipos }))
}

pub async fn store(Valid(form): Valid<StoreTipoEquipo>) -> laravel::Result<Redirect> {
    create!(TipoEquipo { ..form }).await?;
    inertia::flash("toast", "Tipo de equipo creado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(mut tipo_equipo: TipoEquipo, Valid(form): Valid<UpdateTipoEquipo>) -> laravel::Result<Redirect> {
    update!(tipo_equipo { ..form }).await?;
    inertia::flash("toast", "Tipo de equipo actualizado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, tipo_equipo: TipoEquipo) -> laravel::Result<Redirect> {
    tipo_equipo.delete().await?;
    inertia::flash("toast", "Tipo de equipo eliminado correctamente.")?;

    Ok(redirect!(index))
}
