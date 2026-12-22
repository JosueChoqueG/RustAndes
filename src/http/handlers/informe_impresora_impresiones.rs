use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Impresora, InformeImpresora, Oficina, User};

pub async fn show(_user: Authenticated<User>, mut informe_impresora: InformeImpresora) -> laravel::Result<Page> {
    informe_impresora
        .load(InformeImpresora::impresora.with((
            Impresora::oficina.with(Oficina::agencia),
            Impresora::responsable,
            Impresora::marca,
            Impresora::modelo,
        )))
        .await?;

    Ok(inertia::render(
        "Reports/InformeImpresoraPrint",
        props! { informe => informe_impresora },
    ))
}
