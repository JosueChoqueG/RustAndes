use laravel::db::FromRow;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Incidencia {
    pub id: u64,
    pub tipo: Option<String>,
    pub modulo: Option<String>,
    pub problema: Option<String>,
    pub descripcion: Option<String>,
    pub solucion: Option<String>,
    pub usuario_afectado: Option<String>,
    pub agencia: Option<String>,
    pub sub_agencia: Option<String>,
    pub prioridad: Option<String>,
    pub estado: String,
    pub atendido_por: u64,
    pub tecnico_nombre: Option<String>,
    pub created_at: Option<String>,
    pub updated_at: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Tecnico {
    pub id: u64,
    pub name: String,
    pub email: String,
}
