use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Contabillete, Mantenimiento, Oficina, User};

pub async fn show(Authenticated(user): Authenticated<User>, mut contabillete: Contabillete) -> laravel::Result<Page> {
    contabillete
        .load((
            Contabillete::oficina.with(Oficina::agencia),
            Contabillete::responsable,
            Contabillete::marca,
            Contabillete::modelo,
        ))
        .await?;

    let historial_mantenimientos = Mantenimiento::query()
        .with(Mantenimiento::tecnico)
        .filter(Mantenimiento::mantenible_type.eq("contabillete") & Mantenimiento::mantenible_id.eq(contabillete.id))
        .order_by(Mantenimiento::fecha_mantenimiento.desc())
        .order_by(Mantenimiento::id.desc())
        .limit(10)
        .get()
        .await?;

    let fallas_historial = Mantenimiento::query()
        .with(Mantenimiento::tecnico)
        .filter(
            Mantenimiento::mantenible_type.eq("contabillete")
                & Mantenimiento::mantenible_id.eq(contabillete.id)
                & Mantenimiento::fallas_detectadas.is_not_null()
                & Mantenimiento::fallas_detectadas.ne(""),
        )
        .order_by(Mantenimiento::fecha_mantenimiento.desc())
        .order_by(Mantenimiento::id.desc())
        .limit(10)
        .get()
        .await?;

    Ok(inertia::render(
        "Assets/ContabilleteHojaVida",
        props! {
            contabillete,
            tecnico => user.name,
            historial_mantenimientos,
            fallas_historial,
        },
    ))
}
