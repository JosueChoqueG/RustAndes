use std::collections::HashMap;

use crate::models::Mantenimiento;

pub async fn grouped_for(mantenible_type: &str, ids: Vec<u64>) -> laravel::Result<HashMap<u64, Vec<Mantenimiento>>> {
    let mut grouped: HashMap<u64, Vec<Mantenimiento>> = HashMap::new();
    if ids.is_empty() {
        return Ok(grouped);
    }

    let mantenimientos = Mantenimiento::query()
        .with(Mantenimiento::tecnico)
        .filter(Mantenimiento::mantenible_type.eq(mantenible_type) & Mantenimiento::mantenible_id.is_in(ids))
        .order_by(Mantenimiento::fecha_mantenimiento.desc())
        .order_by(Mantenimiento::id.desc())
        .get()
        .await?;

    for m in mantenimientos {
        grouped.entry(m.mantenible_id).or_default().push(m);
    }

    Ok(grouped)
}
