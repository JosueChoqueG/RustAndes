use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Computadora, Mantenimiento, Modelo, Oficina, User};

pub async fn show(Authenticated(user): Authenticated<User>, mut computadora: Computadora) -> laravel::Result<Page> {
    computadora
        .load((
            Computadora::oficina.with(Oficina::agencia),
            Computadora::tipo_equipo,
            Computadora::hardware,
            Computadora::modelo.with(Modelo::marca),
            Computadora::sistema_operativo,
            Computadora::responsable,
        ))
        .await?;

    let historial_mantenimientos = Mantenimiento::query()
        .with(Mantenimiento::tecnico)
        .filter(Mantenimiento::mantenible_type.eq("equipo") & Mantenimiento::mantenible_id.eq(computadora.id))
        .order_by(Mantenimiento::fecha_mantenimiento.desc())
        .order_by(Mantenimiento::id.desc())
        .limit(10)
        .get()
        .await?;

    let fallas_historial = Mantenimiento::query()
        .with(Mantenimiento::tecnico)
        .filter(
            Mantenimiento::mantenible_type.eq("equipo")
                & Mantenimiento::mantenible_id.eq(computadora.id)
                & Mantenimiento::fallas_detectadas.is_not_null()
                & Mantenimiento::fallas_detectadas.ne(""),
        )
        .order_by(Mantenimiento::fecha_mantenimiento.desc())
        .order_by(Mantenimiento::id.desc())
        .limit(10)
        .get()
        .await?;

    Ok(inertia::render(
        "Assets/ComputadoraHojaVida",
        props! {
            equipo => computadora,
            tecnico => user.name,
            historial_mantenimientos,
            fallas_historial,
        },
    ))
}
