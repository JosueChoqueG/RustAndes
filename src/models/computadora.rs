use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::{Timestamp, civil::Date};

use crate::models::{EstadoActivo, Hardware, Modelo, Oficina, Responsable, SistemaOperativo, TipoEquipo};

pub const OPCIONES_VPN: [&str; 2] = ["Sí", "No"];

#[model(table = "computadoras")]
pub struct Computadora {
    pub id: u64,
    pub nombre_dispositivo: String,
    pub numero_serie: Option<String>,
    pub direccion_ip: Option<String>,
    pub fecha_adquisicion: Option<Date>,
    #[default]
    pub estado_equipo: Option<String>,
    pub estado_activo_id: Option<u16>,
    pub observacion: Option<String>,
    pub copias_seguridad: Option<String>,
    pub depreciacion_anual: Option<Decimal>,
    pub programas_instalados: Option<String>,
    pub licencias: Option<String>,
    #[default]
    pub vpn_cusco: Option<String>,
    #[default]
    pub vpn_abancay: Option<String>,
    pub antivirus: Option<String>,
    pub oficina_id: u64,
    pub tipoequipo_id: u64,
    pub hardware_id: u64,
    pub modelo_id: u64,
    pub sistemaoperativo_id: u64,
    pub responsable_id: Option<u64>,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,
    pub direccion_mac: Option<String>,

    #[belongs_to]
    pub oficina: BelongsTo<Oficina>,
    #[belongs_to(foreign_key = "tipoequipo_id")]
    pub tipo_equipo: BelongsTo<TipoEquipo>,
    #[belongs_to]
    pub hardware: BelongsTo<Hardware>,
    #[belongs_to]
    pub modelo: BelongsTo<Modelo>,
    #[belongs_to(foreign_key = "sistemaoperativo_id")]
    pub sistema_operativo: BelongsTo<SistemaOperativo>,
    #[belongs_to]
    pub responsable: BelongsTo<Option<Responsable>>,
    #[belongs_to]
    pub estado_activo: BelongsTo<Option<EstadoActivo>>,
}

#[factory(Computadora)]
pub struct ComputadoraFactory;

impl ComputadoraFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Computadora> {
        let num = fake.unique().number(1000..=999_999);
        create!(Computadora {
            nombre_dispositivo: format!("PC-ANDES-{num}"),
            numero_serie: format!("SN-PC-{num}"),
            direccion_ip: "192.168.10.50",
            direccion_mac: "00:1A:2B:3C:4D:5E",
            estado_equipo: "Operativo",
            vpn_cusco: "No",
            vpn_abancay: "No",
            antivirus: "ESET Endpoint Security",
            oficina: Oficina::factory(),
            tipo_equipo: TipoEquipo::factory(),
            hardware: Hardware::factory(),
            modelo: Modelo::factory(),
            sistema_operativo: SistemaOperativo::factory(),
        })
    }
}
