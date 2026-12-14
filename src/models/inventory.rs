use laravel::db::FromRow;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Agencia {
    pub id: u64,
    pub codigo_agencia: String,
    pub nombre_agencia: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Oficina {
    pub id: u64,
    pub nombre_oficina: Option<String>,
    pub agencia_id: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct OficinaConAgencia {
    pub id: u64,
    pub nombre_oficina: Option<String>,
    pub agencia_id: u64,
    pub codigo_agencia: String,
    pub nombre_agencia: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct Responsable {
    pub id: u64,
    pub dni: Option<String>,
    pub nombre_responsable: String,
    pub cargo: Option<String>,
    pub oficina_id: Option<u64>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct TipoEquipo {
    pub id: u64,
    pub nombre_tipo: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct ModeloCatalogo {
    pub id: u64,
    pub nombre_modelo: String,
    pub nombre_marca: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct HardwareCatalogo {
    pub id: u64,
    pub procesador: Option<String>,
    pub ram_gb: Option<i32>,
    pub almacenamiento_gb: Option<i32>,
    pub tipo_almacenamiento: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct SistemaOperativoCatalogo {
    pub id: u64,
    pub nombre_so: Option<String>,
    pub edicion: Option<String>,
    pub version: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct EquipoDetalle {
    pub id: u64,
    pub nombre_dispositivo: String,
    pub numero_serie: Option<String>,
    pub direccion_ip: Option<String>,
    pub direccion_mac: Option<String>,
    pub fecha_adquisicion: Option<String>,
    pub estado_equipo: Option<String>,
    pub fecha_mantenimiento: Option<String>,
    pub observacion: Option<String>,
    pub programas_instalados: Option<String>,
    pub antivirus: Option<String>,
    pub oficina_id: u64,
    pub nombre_oficina: Option<String>,
    pub agencia_id: u64,
    pub nombre_agencia: String,
    pub tipo_equipo: String,
    pub marca: String,
    pub modelo: String,
    pub procesador: Option<String>,
    pub ram_gb: Option<i32>,
    pub almacenamiento_gb: Option<i32>,
    pub tipo_almacenamiento: Option<String>,
    pub sistema_operativo: Option<String>,
    pub responsable_id: Option<u64>,
    pub nombre_responsable: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct ImpresoraDetalle {
    pub id: u64,
    pub oficina_id: u64,
    pub nombre_oficina: Option<String>,
    pub nombre_agencia: String,
    pub tipo_impresora: String,
    pub marca_impresora: String,
    pub modelo_impresora: String,
    pub serie_impresora: String,
    pub fecha_adquisicion: Option<String>,
    pub tipo_conexion: Option<String>,
    pub nombre_host: Option<String>,
    pub direccion_ip: Option<String>,
    pub estado_impresora: Option<String>,
    pub modelo_consumible: Option<String>,
    pub cantidad_impresion: Option<i32>,
    pub capacidad_impresion: Option<i32>,
    pub cantidad_escaneo: Option<i32>,
    pub responsable_id: Option<u64>,
    pub nombre_responsable: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct TermicaDetalle {
    pub id: u64,
    pub oficina_id: u64,
    pub nombre_oficina: Option<String>,
    pub nombre_agencia: String,
    pub tipo_termica: String,
    pub marca_termica: String,
    pub modelo_termica: String,
    pub serie_termica: String,
    pub fecha_adquisicion: Option<String>,
    pub tipo_conexion: Option<String>,
    pub nombre_host: Option<String>,
    pub direccion_ip: Option<String>,
    pub estado_termica: Option<String>,
    pub velocidad_impresion: Option<String>,
    pub cantidad_impresion: Option<u32>,
    pub responsable_id: Option<u64>,
    pub nombre_responsable: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct ContabilleteDetalle {
    pub id: u64,
    pub oficina_id: u64,
    pub nombre_oficina: Option<String>,
    pub nombre_agencia: String,
    pub tipo_contabilletes: String,
    pub marca_contabilletes: String,
    pub modelo_contabilletes: String,
    pub serie_contabilletes: String,
    pub fecha_adquisicion: Option<String>,
    pub velocidad_contabilletes: Option<String>,
    pub capacidad_tolva: Option<u32>,
    pub capacidad_bandeja: Option<u32>,
    pub tipo_deteccion: Option<String>,
    pub estado_contabilletes: Option<String>,
    pub responsable_id: Option<u64>,
    pub nombre_responsable: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
pub struct MantenimientoItem {
    pub id: u64,
    pub fecha_mantenimiento: String,
    pub tipo_mantenimiento: String,
    pub descripcion_mantenimiento: String,
    pub fallas: Option<String>,
    pub soluciones: Option<String>,
    pub observaciones: Option<String>,
}
