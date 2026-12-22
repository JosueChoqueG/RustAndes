use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Impresora, Mantenimiento, Oficina, User};

pub async fn show(Authenticated(user): Authenticated<User>, mut impresora: Impresora) -> laravel::Result<Page> {
    impresora
        .load((
            Impresora::oficina.with(Oficina::agencia),
            Impresora::responsable,
            Impresora::marca,
            Impresora::modelo,
        ))
        .await?;

    let historial_mantenimientos = Mantenimiento::query()
        .with(Mantenimiento::tecnico)
        .filter(Mantenimiento::mantenible_type.eq("impresora") & Mantenimiento::mantenible_id.eq(impresora.id))
        .order_by(Mantenimiento::fecha_mantenimiento.desc())
        .order_by(Mantenimiento::id.desc())
        .limit(10)
        .get()
        .await?;

    let fallas_historial = Mantenimiento::query()
        .with(Mantenimiento::tecnico)
        .filter(
            Mantenimiento::mantenible_type.eq("impresora")
                & Mantenimiento::mantenible_id.eq(impresora.id)
                & Mantenimiento::fallas_detectadas.is_not_null()
                & Mantenimiento::fallas_detectadas.ne(""),
        )
        .order_by(Mantenimiento::fecha_mantenimiento.desc())
        .order_by(Mantenimiento::id.desc())
        .limit(10)
        .get()
        .await?;

    Ok(inertia::render(
        "Assets/ImpresoraHojaVida",
        props! {
            impresora,
            tecnico => user.name,
            historial_mantenimientos,
            fallas_historial,
        },
    ))
}
