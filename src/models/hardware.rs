use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

pub const TIPOS_ALMACENAMIENTO: [&str; 5] = ["HDD", "SSD", "NVMe", "M.2", "HÍBRIDO"];

#[model(table = "hardwares")]
pub struct Hardware {
    pub id: u64,
    pub procesador: Option<String>,
    pub ram_gb: Option<i32>,
    pub almacenamiento_gb: Option<i32>,
    pub tipo_almacenamiento: Option<String>,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,
}

impl Hardware {
    pub fn descripcion_completa(&self) -> String {
        format!(
            "{} | {}GB RAM | {}GB {}",
            self.procesador.as_deref().unwrap_or("N/A"),
            self.ram_gb.unwrap_or(0),
            self.almacenamiento_gb.unwrap_or(0),
            self.tipo_almacenamiento.as_deref().unwrap_or("N/A"),
        )
    }
}

#[factory(Hardware)]
pub struct HardwareFactory;

impl HardwareFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<Hardware> {
        create!(Hardware {
            procesador: "Intel Core i5-12400",
            ram_gb: 16,
            almacenamiento_gb: 512,
            tipo_almacenamiento: "NVMe",
        })
    }
}
