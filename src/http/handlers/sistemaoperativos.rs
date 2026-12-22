use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{SistemaOperativo, User};

#[laravel::input(fills = SistemaOperativo)]
#[validate(authenticated)]
pub struct SistemaOperativoInput {
    #[validate(required, max_length(50))]
    pub nombre_so: String,
    #[validate(max_length(50))]
    pub edicion: Option<String>,
    #[validate(max_length(20))]
    pub version: Option<String>,
}

pub async fn index(_user: Authenticated<User>) -> laravel::Result<Page> {
    let sistemaoperativos = SistemaOperativo::query()
        .order_by(SistemaOperativo::nombre_so)
        .get()
        .await?;

    Ok(inertia::render(
        "Catalogs/SistemaOperativos",
        props! { sistemaoperativos },
    ))
}

pub async fn store(Valid(form): Valid<SistemaOperativoInput>) -> laravel::Result<Redirect> {
    create!(SistemaOperativo { ..form }).await?;
    inertia::flash("toast", "Sistema operativo creado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(
    mut sistema_operativo: SistemaOperativo,
    Valid(form): Valid<SistemaOperativoInput>,
) -> laravel::Result<Redirect> {
    update!(sistema_operativo { ..form }).await?;
    inertia::flash("toast", "Sistema operativo actualizado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, sistema_operativo: SistemaOperativo) -> laravel::Result<Redirect> {
    sistema_operativo.delete().await?;
    inertia::flash("toast", "Sistema operativo eliminado correctamente.")?;

    Ok(redirect!(index))
}
