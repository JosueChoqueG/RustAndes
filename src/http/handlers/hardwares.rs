use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{Hardware, TIPOS_ALMACENAMIENTO, User};

#[laravel::input(fills = Hardware)]
#[validate(authenticated)]
pub struct HardwareInput {
    #[validate(max_length(100))]
    pub procesador: Option<String>,
    #[validate(required, min_value(1))]
    pub ram_gb: i32,
    #[validate(required, min_value(1))]
    pub almacenamiento_gb: i32,
    #[validate(required, one_of(["HDD", "SSD", "NVMe", "M.2", "HÍBRIDO"]))]
    pub tipo_almacenamiento: String,
}

pub async fn index(_user: Authenticated<User>) -> laravel::Result<Page> {
    let hardwares = Hardware::query().order_by(Hardware::id.desc()).get().await?;

    Ok(inertia::render(
        "Catalogs/Hardwares",
        props! {
            hardwares,
            tipos_almacenamiento => TIPOS_ALMACENAMIENTO,
        },
    ))
}

pub async fn store(Valid(form): Valid<HardwareInput>) -> laravel::Result<Redirect> {
    create!(Hardware { ..form }).await?;
    inertia::flash("toast", "Hardware creado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(mut hardware: Hardware, Valid(form): Valid<HardwareInput>) -> laravel::Result<Redirect> {
    update!(hardware { ..form }).await?;
    inertia::flash("toast", "Hardware actualizado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, hardware: Hardware) -> laravel::Result<Redirect> {
    hardware.delete().await?;
    inertia::flash("toast", "Hardware eliminado correctamente.")?;

    Ok(redirect!(index))
}
