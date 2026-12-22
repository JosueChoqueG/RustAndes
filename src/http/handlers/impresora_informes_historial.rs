use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Impresora, InformeImpresora, Oficina, User};

pub async fn show(_user: Authenticated<User>, mut impresora: Impresora) -> laravel::Result<Page> {
    impresora
        .load((
            Impresora::oficina.with(Oficina::agencia),
            Impresora::marca,
            Impresora::modelo,
            Impresora::responsable,
        ))
        .await?;

    let informes = InformeImpresora::query()
        .filter(InformeImpresora::impresora_id.eq(impresora.id))
        .order_by(InformeImpresora::fecha_informe.desc())
        .order_by(InformeImpresora::id.desc())
        .get()
        .await?;

    let total = informes.len();
    let atascos = informes.iter().filter(|i| i.tipo_informe == "Atasco de Papel").count();
    let fallas = informes.iter().filter(|i| i.tipo_informe == "Falla").count();
    let mantenimientos = informes.iter().filter(|i| i.tipo_informe == "Mantenimiento").count();
    let ultimo_fecha = informes.first().map(|i| i.fecha_informe);

    Ok(inertia::render(
        "Reports/ImpresoraInformesHistorial",
        props! {
            impresora,
            informes,
            estadisticas => serde_json::json!({
                "total": total,
                "atascos": atascos,
                "fallas": fallas,
                "mantenimientos": mantenimientos,
                "ultimo_fecha": ultimo_fecha,
            }),
        },
    ))
}
