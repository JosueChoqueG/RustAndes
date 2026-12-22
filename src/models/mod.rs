mod agencia;
mod bitacora_cambio;
mod computadora;
mod contabillete;
mod estado_activo;
mod hardware;
mod impresora;
mod incidencia;
mod informe_impresora;
mod mantenimiento;
mod marca;
mod modelo;
mod oficina;
mod responsable;
mod servicio_internet;
mod sistema_operativo;
mod tipo_equipo;
mod user;

pub use agencia::{Agencia, AgenciaFactory};
pub use bitacora_cambio::BitacoraCambio;
pub use computadora::{Computadora, ComputadoraFactory, OPCIONES_VPN};
pub use contabillete::{Contabillete, ContabilleteFactory};
pub use estado_activo::{ESTADOS_ACTIVO, EstadoActivo};
pub use hardware::{Hardware, HardwareFactory, TIPOS_ALMACENAMIENTO};
pub use impresora::{Impresora, ImpresoraFactory, TIPOS_CONEXION_IMPRESORA};
pub use incidencia::{
    ESTADOS_INCIDENCIA, EstadoIncidencia, Incidencia, IncidenciaFactory, Modulo, PRIORIDADES_INCIDENCIA, Prioridad,
    TipoIncidencia,
};
pub use informe_impresora::{
    ESTADOS_INFORME_EQUIPO, InformeImpresora, InformeImpresoraFactory, TIPOS_INFORME_IMPRESORA,
};
pub use mantenimiento::{Mantenimiento, MantenimientoFactory, TIPOS_MANTENIBLE, TIPOS_MANTENIMIENTO};
pub use marca::{Marca, MarcaFactory};
pub use modelo::{Modelo, ModeloFactory};
pub use oficina::{Oficina, OficinaFactory};
pub use responsable::{CARGOS_COMUNES, Responsable, ResponsableFactory};
pub use servicio_internet::{ServicioInternet, ServicioInternetFactory, TIPOS_INSTALACION_INTERNET};
pub use sistema_operativo::{SistemaOperativo, SistemaOperativoFactory};
pub use tipo_equipo::{TipoEquipo, TipoEquipoFactory};
pub use user::{User, UserFactory};
