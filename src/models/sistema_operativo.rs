use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model(table = "sistemaoperativos")]
pub struct SistemaOperativo {
    pub id: u64,
    pub nombre_so: Option<String>,
    pub edicion: Option<String>,
    pub version: Option<String>,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,
}

impl SistemaOperativo {
    pub fn nombre_completo(&self) -> String {
        let base = format!(
            "{} {}",
            self.nombre_so.as_deref().unwrap_or(""),
            self.edicion.as_deref().unwrap_or(""),
        )
        .trim()
        .to_string();

        match self.version.as_deref().filter(|v| !v.trim().is_empty()) {
            Some(ver) if !base.is_empty() => format!("{base} ({ver})"),
            Some(ver) => ver.to_string(),
            None if !base.is_empty() => base,
            None => "N/A".to_string(),
        }
    }
}

#[factory(SistemaOperativo)]
pub struct SistemaOperativoFactory;

impl SistemaOperativoFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<SistemaOperativo> {
        create!(SistemaOperativo {
            nombre_so: "Windows 11",
            edicion: "Pro",
            version: "24H2",
        })
    }
}
