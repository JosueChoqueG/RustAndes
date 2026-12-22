use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::Oficina;

pub const TIPOS_INSTALACION_INTERNET: [&str; 4] = ["Fibra óptica", "Radioenlace", "RPC", "Starlink"];

#[model(table = "servicios_internet")]
pub struct ServicioInternet {
    pub id: u64,
    pub oficina_id: u64,
    pub direccion: Option<String>,
    pub coordenada: Option<String>,
    pub megas_contratado: String,
    pub tipo_instalacion: Option<String>,
    pub nombre_proveedor: String,
    pub telefono_proveedor: Option<String>,
    pub contrasena_router: Option<String>,
    pub nombre_wifi: Option<String>,
    pub contrasena_wifi: Option<String>,
    pub direccion_ip: Option<String>,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,

    #[belongs_to]
    pub oficina: BelongsTo<Oficina>,
}

#[factory(ServicioInternet)]
pub struct ServicioInternetFactory;

impl ServicioInternetFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<ServicioInternet> {
        create!(ServicioInternet {
            oficina: Oficina::factory(),
            megas_contratado: "200 Mbps",
            tipo_instalacion: "Fibra óptica",
            nombre_proveedor: "Claro Empresas",
            direccion_ip: "190.12.34.56",
        })
    }
}
