use laravel::model::{BelongsToMany, model};
use laravel::time::Timestamp;

use crate::models::Role;

pub const DEFAULT_PERMISSIONS: [(&str, &str, &str, &str); 13] = [
    (
        "Ver Panel",
        "dashboard.view",
        "General",
        "Acceso al panel principal e indicadores",
    ),
    (
        "Gestionar Catálogos",
        "catalogs.manage",
        "Catálogos",
        "Crear, editar y eliminar agencias, oficinas, marcas, modelos, etc.",
    ),
    (
        "Ver Computadoras",
        "computadoras.view",
        "Activos TI",
        "Consultar listado y hojas de vida de computadoras",
    ),
    (
        "Gestionar Computadoras",
        "computadoras.manage",
        "Activos TI",
        "Crear, editar, eliminar y exportar computadoras",
    ),
    (
        "Ver Impresoras",
        "impresoras.view",
        "Activos TI",
        "Consultar listado y hojas de vida de impresoras",
    ),
    (
        "Gestionar Impresoras",
        "impresoras.manage",
        "Activos TI",
        "Crear, editar, eliminar y exportar impresoras",
    ),
    (
        "Gestionar Contadoras",
        "contabilletes.manage",
        "Activos TI",
        "Crear, editar, eliminar y exportar contadoras de billetes",
    ),
    (
        "Gestionar Mantenimientos",
        "mantenimientos.manage",
        "Soporte",
        "Registrar y actualizar mantenimientos preventivos y correctivos",
    ),
    (
        "Gestionar Informes",
        "informes.manage",
        "Soporte",
        "Crear, imprimir y eliminar informes técnicos de impresoras",
    ),
    (
        "Ver Bitácora",
        "bitacora.view",
        "Auditoría",
        "Consultar historial de cambios y sincronizaciones del agente",
    ),
    (
        "Gestionar Internet",
        "internet.manage",
        "Conectividad",
        "Administrar enlaces de internet, Wi-Fi y credenciales",
    ),
    (
        "Gestionar Usuarios",
        "users.manage",
        "Seguridad",
        "Crear, editar, asignar roles y eliminar cuentas de usuario",
    ),
    (
        "Gestionar Roles",
        "roles.manage",
        "Seguridad",
        "Crear, editar y asignar permisos a roles del sistema",
    ),
];

#[model(table = "permissions")]
pub struct Permission {
    pub id: u64,
    pub name: String,
    pub slug: String,
    pub group_name: String,
    pub description: Option<String>,
    pub created_at: Option<Timestamp>,
    pub updated_at: Option<Timestamp>,

    #[belongs_to_many(
        table = "permission_role",
        foreign_join_key = "permission_id",
        related_join_key = "role_id"
    )]
    pub roles: BelongsToMany<Role>,
}
