use laravel::model::{create, update};
use laravel::time::Dates;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

use crate::actions::bitacora;
use crate::models::{Computadora, EstadoActivo, Hardware, Marca, Modelo, Oficina, SistemaOperativo, TipoEquipo};

const GENERIC_SERIALS: [&str; 9] = [
    "TO BE FILLED BY O.E.M.",
    "DEFAULT STRING",
    "SYSTEM SERIAL NUMBER",
    "NONE",
    "NULL",
    "UNKNOWN",
    "0123456789",
    "CHASSIS SERIAL NUMBER",
    "123456789",
];

#[derive(Debug, Clone, Deserialize)]
pub struct AgentSyncPayload {
    pub hostname: String,
    pub serial_number: Option<String>,
    pub mac_address: Option<String>,
    pub ip_address: Option<String>,
    pub manufacturer: Option<String>,
    pub model: Option<String>,
    pub processor: Option<String>,
    pub ram_gb: Option<f64>,
    pub storage_gb: Option<f64>,
    pub storage_type: Option<String>,
    pub os_name: Option<String>,
    pub os_edition: Option<String>,
    pub os_version: Option<String>,
    pub antivirus: Option<String>,
    pub chassis_type: Option<String>,
    pub installed_software: Option<String>,
    pub printers: Option<Value>,
    pub logged_user: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct AgentEquipoSummary {
    pub id: u64,
    pub nombre_dispositivo: String,
    pub numero_serie: Option<String>,
    pub ip: Option<String>,
    pub mac: Option<String>,
    pub hardware: String,
    pub sistema_operativo: String,
    pub modelo: String,
}

#[derive(Debug, Serialize)]
pub struct AgentSyncResult {
    pub success: bool,
    pub action: &'static str,
    pub equipo: AgentEquipoSummary,
    pub message: &'static str,
}

pub enum SyncOutcome {
    Ok(AgentSyncResult),
    MissingBaseCatalogs(&'static str),
}

pub async fn sync_telemetry(payload: AgentSyncPayload, client_ip: Option<String>) -> laravel::Result<SyncOutcome> {
    let hostname = truncate_chars(&payload.hostname.trim().to_uppercase(), 100);
    let serial_number = normalize_serial(payload.serial_number.as_deref());
    let mac_address = payload
        .mac_address
        .as_deref()
        .map(|s| truncate_chars(&s.trim().to_uppercase(), 17))
        .filter(|s| !s.is_empty());
    let ip_address = payload
        .ip_address
        .as_deref()
        .map(|s| truncate_chars(s.trim(), 45))
        .filter(|s| !s.is_empty());
    let logged_user = payload
        .logged_user
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("Sistema");

    let marca_nombre = normalize_manufacturer(payload.manufacturer.as_deref());
    let marca = Marca::first_or_create(Marca::nombre_marca.eq(&marca_nombre), create!(Marca { .. })).await?;

    let modelo_nombre = normalize_model(payload.model.as_deref());
    let modelo = Modelo::first_or_create(
        Modelo::nombre_modelo.eq(&modelo_nombre) & Modelo::marca_id.eq(marca.id),
        create!(Modelo { .. }),
    )
    .await?;

    let so_nombre = truncate_chars(
        payload
            .os_name
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .unwrap_or("Windows"),
        50,
    );
    let so_edicion = truncate_chars(
        payload
            .os_edition
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .unwrap_or("Pro"),
        50,
    );
    let so_version = truncate_chars(
        payload
            .os_version
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .unwrap_or("10/11"),
        20,
    );
    let so = SistemaOperativo::first_or_create(
        SistemaOperativo::nombre_so.eq(&so_nombre)
            & SistemaOperativo::edicion.eq(&so_edicion)
            & SistemaOperativo::version.eq(&so_version),
        create!(SistemaOperativo { .. }),
    )
    .await?;

    let procesador = truncate_chars(
        payload
            .processor
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .unwrap_or("Desconocido"),
        100,
    );
    let ram_gb = payload.ram_gb.unwrap_or(8.0).round() as i32;
    let almacenamiento_gb = payload.storage_gb.unwrap_or(256.0).round() as i32;
    let tipo_almacenamiento = normalize_storage_type(payload.storage_type.as_deref());

    let hardware = Hardware::first_or_create(
        Hardware::procesador.eq(&procesador)
            & Hardware::ram_gb.eq(ram_gb)
            & Hardware::almacenamiento_gb.eq(almacenamiento_gb)
            & Hardware::tipo_almacenamiento.eq(&tipo_almacenamiento),
        create!(Hardware { .. }),
    )
    .await?;

    let tipo_equipo = resolve_tipo_equipo(payload.chassis_type.as_deref()).await?;
    let oficina_default = resolve_oficina_default().await?;

    let existing = find_matching_equipo(
        serial_number.as_deref(),
        mac_address.as_deref(),
        &hostname,
        ip_address.as_deref(),
    )
    .await?;

    let printers_info = format_printers(payload.printers.as_ref());
    let fecha_sync = laravel::now().format("%d/%m/%Y %H:%M:%S");
    let antivirus = payload
        .antivirus
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(|s| truncate_chars(s, 100));

    let (equipo, action, message) = if let Some(mut equipo) = existing {
        let prev = json!({
            "nombre_dispositivo": equipo.nombre_dispositivo,
            "direccion_ip": equipo.direccion_ip,
            "direccion_mac": equipo.direccion_mac,
            "hardware_id": equipo.hardware_id,
            "modelo_id": equipo.modelo_id,
            "sistemaoperativo_id": equipo.sistemaoperativo_id,
        });

        let nuevo_nombre =
            if !hostname.is_empty() && !hostname.starts_with("HOST-") && !hostname.starts_with("DISPOSITIVO-") {
                hostname.clone()
            } else {
                equipo.nombre_dispositivo.clone()
            };

        let nuevo_hardware_id = if procesador != "Desconocido" {
            hardware.id
        } else {
            equipo.hardware_id
        };
        let nuevo_modelo_id = if modelo_nombre != "ESTÁNDAR" {
            modelo.id
        } else {
            equipo.modelo_id
        };
        let nuevo_so_id = if so_nombre != "Windows" {
            so.id
        } else {
            equipo.sistemaoperativo_id
        };

        let nueva_ip = ip_address.or_else(|| equipo.direccion_ip.clone());
        let nueva_mac = mac_address.or_else(|| equipo.direccion_mac.clone());
        let nueva_serie = match (&equipo.numero_serie, serial_number) {
            (Some(s), _) if !s.trim().is_empty() => Some(s.clone()),
            (_, Some(sn)) => Some(sn),
            _ => None,
        };
        let nuevo_antivirus = antivirus.or_else(|| equipo.antivirus.clone());
        let nuevos_programas = payload
            .installed_software
            .filter(|s| !s.trim().is_empty())
            .or_else(|| equipo.programas_instalados.clone());

        let clean_obs = strip_agent_lines(equipo.observacion.as_deref().unwrap_or(""));
        let agent_note = format!("[Andes-Agent: Sincronizado el {fecha_sync} por {logged_user}]{printers_info}");
        let nueva_obs = if clean_obs.is_empty() {
            agent_note
        } else {
            format!("{clean_obs}\n{agent_note}")
        };

        update!(equipo {
            nombre_dispositivo: nuevo_nombre,
            numero_serie: nueva_serie,
            direccion_ip: nueva_ip,
            direccion_mac: nueva_mac,
            hardware_id: nuevo_hardware_id,
            modelo_id: nuevo_modelo_id,
            sistemaoperativo_id: nuevo_so_id,
            antivirus: nuevo_antivirus,
            programas_instalados: nuevos_programas,
            observacion: nueva_obs,
        })
        .await?;

        let next = json!({
            "nombre_dispositivo": equipo.nombre_dispositivo,
            "direccion_ip": equipo.direccion_ip,
            "direccion_mac": equipo.direccion_mac,
            "hardware_id": equipo.hardware_id,
            "modelo_id": equipo.modelo_id,
            "sistemaoperativo_id": equipo.sistemaoperativo_id,
        });

        if prev != next {
            bitacora::registrar(
                None,
                "computadora",
                equipo.id,
                "agent_sync_updated",
                Some(prev),
                Some(next),
                client_ip,
            )
            .await?;
        }

        (
            equipo,
            "updated",
            "Equipo existente sincronizado y actualizado con éxito.",
        )
    } else {
        let (Some(oficina), Some(tipo)) = (oficina_default, tipo_equipo) else {
            return Ok(SyncOutcome::MissingBaseCatalogs(
                "Faltan catálogos base (Oficinas o Tipos de Equipo) para registrar equipos nuevos.",
            ));
        };

        let estado_operativo_id = EstadoActivo::query()
            .filter(EstadoActivo::nombre.eq("Operativo"))
            .value(EstadoActivo::id)
            .await?;

        let observacion =
            format!("[Andes-Agent: Registrado automáticamente el {fecha_sync} por {logged_user}]{printers_info}");

        let equipo = create!(Computadora {
            nombre_dispositivo: hostname,
            numero_serie: serial_number,
            direccion_ip: ip_address,
            direccion_mac: mac_address,
            estado_equipo: "Operativo",
            estado_activo_id: estado_operativo_id,
            oficina_id: oficina.id,
            tipoequipo_id: tipo.id,
            hardware_id: hardware.id,
            modelo_id: modelo.id,
            sistemaoperativo_id: so.id,
            antivirus,
            programas_instalados: payload.installed_software,
            observacion,
        })
        .await?;

        bitacora::registrar(
            None,
            "computadora",
            equipo.id,
            "agent_sync_created",
            None,
            Some(json!({
                "nombre_dispositivo": equipo.nombre_dispositivo,
                "numero_serie": equipo.numero_serie,
                "direccion_ip": equipo.direccion_ip,
                "direccion_mac": equipo.direccion_mac,
            })),
            client_ip,
        )
        .await?;

        (
            equipo,
            "created",
            "Equipo nuevo detectado y registrado automáticamente con éxito.",
        )
    };

    Ok(SyncOutcome::Ok(AgentSyncResult {
        success: true,
        action,
        equipo: AgentEquipoSummary {
            id: equipo.id,
            nombre_dispositivo: equipo.nombre_dispositivo,
            numero_serie: equipo.numero_serie,
            ip: equipo.direccion_ip,
            mac: equipo.direccion_mac,
            hardware: hardware.descripcion_completa(),
            sistema_operativo: so.nombre_completo(),
            modelo: format!("{} {}", marca.nombre_marca, modelo.nombre_modelo),
        },
        message,
    }))
}

fn normalize_serial(raw: Option<&str>) -> Option<String> {
    let trimmed = raw?.trim();
    if trimmed.len() < 3 {
        return None;
    }
    let upper = trimmed.to_uppercase();
    if GENERIC_SERIALS.contains(&upper.as_str()) {
        return None;
    }
    Some(truncate_chars(trimmed, 100))
}

fn normalize_manufacturer(raw: Option<&str>) -> String {
    let candidate = raw.unwrap_or("GENÉRICO").trim().to_uppercase();
    if candidate.is_empty() || matches!(candidate.as_str(), "SYSTEM MANUFACTURER" | "TO BE FILLED BY O.E.M.") {
        "GENÉRICO".to_string()
    } else {
        truncate_chars(&candidate, 50)
    }
}

fn normalize_model(raw: Option<&str>) -> String {
    let candidate = raw.unwrap_or("ESTÁNDAR").trim().to_uppercase();
    if candidate.is_empty() || matches!(candidate.as_str(), "SYSTEM PRODUCT NAME" | "TO BE FILLED BY O.E.M.") {
        "ESTÁNDAR".to_string()
    } else {
        truncate_chars(&candidate, 100)
    }
}

fn normalize_storage_type(raw: Option<&str>) -> String {
    let candidate = raw.unwrap_or("SSD").trim().to_uppercase();
    match candidate.as_str() {
        "SSD" | "HDD" | "NVME" | "M.2" | "HÍBRIDO" => candidate,
        _ => "SSD".to_string(),
    }
}

async fn resolve_tipo_equipo(chassis_raw: Option<&str>) -> laravel::Result<Option<TipoEquipo>> {
    let chassis = chassis_raw.unwrap_or("").trim().to_lowercase();

    if (chassis.contains("laptop") || chassis.contains("notebook") || chassis.contains("portable"))
        && let Some(found) = TipoEquipo::query()
            .filter(TipoEquipo::nombre_tipo.contains("LAPTOP") | TipoEquipo::nombre_tipo.contains("Laptop"))
            .first()
            .await?
    {
        return Ok(Some(found));
    } else if (chassis.contains("all in one") || chassis.contains("aio"))
        && let Some(found) = TipoEquipo::query()
            .filter(TipoEquipo::nombre_tipo.contains("ALL IN ONE") | TipoEquipo::nombre_tipo.contains("All in One"))
            .first()
            .await?
    {
        return Ok(Some(found));
    } else if (chassis.contains("mini") || chassis.contains("tiny"))
        && let Some(found) = TipoEquipo::query()
            .filter(
                TipoEquipo::nombre_tipo.contains("MINI")
                    | TipoEquipo::nombre_tipo.contains("Mini")
                    | TipoEquipo::nombre_tipo.contains("TINY"),
            )
            .first()
            .await?
    {
        return Ok(Some(found));
    }

    if let Some(pc) = TipoEquipo::query()
        .filter(TipoEquipo::nombre_tipo.contains("PC"))
        .first()
        .await?
    {
        return Ok(Some(pc));
    }

    TipoEquipo::query().order_by(TipoEquipo::id).first().await
}

async fn resolve_oficina_default() -> laravel::Result<Option<Oficina>> {
    if let Some(ti) = Oficina::query()
        .filter(Oficina::nombre_oficina.eq("TI"))
        .first()
        .await?
    {
        return Ok(Some(ti));
    }

    if let Some(ti_like) = Oficina::query()
        .filter(Oficina::nombre_oficina.contains("TI"))
        .first()
        .await?
    {
        return Ok(Some(ti_like));
    }

    Oficina::query().order_by(Oficina::id).first().await
}

async fn find_matching_equipo(
    serial_number: Option<&str>,
    mac_address: Option<&str>,
    hostname: &str,
    ip_address: Option<&str>,
) -> laravel::Result<Option<Computadora>> {
    if let Some(serial) = serial_number
        && let Some(found) = Computadora::first_where(Computadora::numero_serie.eq(serial)).await?
    {
        return Ok(Some(found));
    }

    if let Some(mac) = mac_address
        && let Some(found) = Computadora::first_where(Computadora::direccion_mac.eq(mac)).await?
    {
        return Ok(Some(found));
    }

    if !hostname.is_empty()
        && !hostname.starts_with("HOST-")
        && let Some(found) = Computadora::first_where(Computadora::nombre_dispositivo.eq(hostname)).await?
    {
        return Ok(Some(found));
    }

    if let Some(ip) = ip_address
        && let Some(found) = Computadora::first_where(Computadora::direccion_ip.eq(ip)).await?
    {
        return Ok(Some(found));
    }

    Ok(None)
}

fn format_printers(printers: Option<&Value>) -> String {
    let Some(val) = printers else {
        return String::new();
    };

    let parsed_from_str;
    let items = match val {
        Value::Array(arr) => arr,
        Value::String(s) => {
            if let Ok(Value::Array(arr)) = serde_json::from_str::<Value>(s) {
                parsed_from_str = arr;
                &parsed_from_str
            } else {
                return String::new();
            }
        }
        _ => return String::new(),
    };

    let list: Vec<String> = items
        .iter()
        .filter_map(|item| match item {
            Value::Object(map) => {
                let name = map.get("name")?.as_str()?.trim();
                if name.is_empty() {
                    return None;
                }
                let port = map
                    .get("port")
                    .and_then(Value::as_str)
                    .map(str::trim)
                    .filter(|p| !p.is_empty());
                Some(match port {
                    Some(p) => format!("{name} ({p})"),
                    None => name.to_string(),
                })
            }
            Value::String(s) if !s.trim().is_empty() => Some(s.trim().to_string()),
            _ => None,
        })
        .collect();

    if list.is_empty() {
        String::new()
    } else {
        format!("\n[Impresoras detectadas]: {}", list.join(" | "))
    }
}

fn strip_agent_lines(obs: &str) -> String {
    obs.lines()
        .map(str::trim)
        .filter(|line| {
            !line.is_empty() && !line.starts_with("[Andes-Agent:") && !line.starts_with("[Impresoras detectadas]:")
        })
        .collect::<Vec<_>>()
        .join("\n")
}

fn truncate_chars(input: &str, max_chars: usize) -> String {
    input.chars().take(max_chars).collect()
}
