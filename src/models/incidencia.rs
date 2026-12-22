use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Agencia, Oficina, User};

pub const PRIORIDADES_INCIDENCIA: [&str; 3] = ["Alta", "Media", "Baja"];
pub const ESTADOS_INCIDENCIA: [&str; 3] = ["Pendiente", "Derivado", "Atendido"];

#[model(table = "estados_incidencia")]
pub struct EstadoIncidencia {
    pub id: u16,
    pub nombre: String,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,
}

#[model(table = "prioridades")]
pub struct Prioridad {
    pub id: u16,
    pub nombre: String,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,
}

#[model(table = "tipos_incidencia")]
pub struct TipoIncidencia {
    pub id: u16,
    pub nombre: String,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,
}

#[model(table = "modulos")]
pub struct Modulo {
    pub id: u16,
    pub nombre: String,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,
}

#[model(table = "incidencias")]
pub struct Incidencia {
    pub id: u64,
    pub tipo: Option<String>,
    pub tipo_incidencia_id: Option<u16>,
    pub modulo: Option<String>,
    pub modulo_id: Option<u16>,
    pub problema: Option<String>,
    pub descripcion: Option<String>,
    pub solucion: Option<String>,
    pub usuario_afectado: Option<String>,
    pub agencia: Option<String>,
    pub agencia_id: Option<u64>,
    pub sub_agencia: Option<String>,
    pub oficina_id: Option<u64>,
    pub afectado_type: Option<String>,
    pub afectado_id: Option<u64>,
    pub prioridad: Option<String>,
    pub prioridad_id: Option<u16>,
    #[default]
    pub estado: String,
    pub estado_incidencia_id: Option<u16>,
    pub atendido_por: u64,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,

    #[belongs_to(foreign_key = "agencia_id")]
    pub agencia_rel: BelongsTo<Option<Agencia>>,
    #[belongs_to(foreign_key = "oficina_id")]
    pub oficina_rel: BelongsTo<Option<Oficina>>,
    #[belongs_to(foreign_key = "atendido_por")]
    pub tecnico: BelongsTo<User>,
}

#[factory(Incidencia)]
pub struct IncidenciaFactory;

impl IncidenciaFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<Incidencia> {
        create!(Incidencia {
            tipo: "software",
            modulo: "SFI",
            problema: "USUARIO SFI BLOQUEADO",
            descripcion: "Desbloqueo solicitado por ventanilla",
            usuario_afectado: "Juan Pérez",
            prioridad: "Media",
            estado: "Pendiente",
            tecnico: User::factory(),
        })
    }
}
