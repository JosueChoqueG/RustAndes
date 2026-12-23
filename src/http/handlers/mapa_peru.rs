use std::collections::{BTreeMap, HashMap};

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Agencia, Computadora, Contabillete, Impresora, Oficina, ServicioInternet, User};

#[derive(Serialize)]
struct AgenciaStat {
    id: u64,
    codigo_agencia: String,
    nombre_agencia: String,
    oficinas: u64,
    computadoras: u64,
    impresoras: u64,
    contabilletes: u64,
    servicios: u64,
}

#[derive(Serialize)]
struct DepartmentStat {
    department_id: String,
    agencias_count: u64,
    oficinas: u64,
    computadoras: u64,
    operativas: u64,
    observacion: u64,
    baja: u64,
    impresoras: u64,
    contabilletes: u64,
    servicios: u64,
    agencias: Vec<AgenciaStat>,
}

fn department_for_agencia(codigo: &str, nombre: &str) -> &'static str {
    let upper = nombre.to_uppercase();
    match codigo {
        "99" | "101" | "102" | "103" | "104" | "105" | "106" | "108" | "109" | "110" | "111" | "112" | "125"
        | "126" => "apurimac",
        "107" | "123" | "124" | "127" => "lima",
        "113" | "118" => "huancavelica",
        "114" | "115" | "120" | "121" => "cusco",
        "116" | "117" => "ayacucho",
        "119" | "122" => "junin",
        "128" => "puno",
        "129" => "arequipa",
        _ => {
            if upper.contains("CUSCO") || upper.contains("URUBAMBA") || upper.contains("SICUANI") {
                "cusco"
            } else if upper.contains("LIMA") || upper.contains("MIRAFLORES") || upper.contains("CAÑETE") {
                "lima"
            } else if upper.contains("AREQUIPA") {
                "arequipa"
            } else if upper.contains("AYACUCHO") || upper.contains("HUAMANGA") {
                "ayacucho"
            } else if upper.contains("HUANCAYO") || upper.contains("JUNIN") {
                "junin"
            } else if upper.contains("PUNO") || upper.contains("AYAVIRI") || upper.contains("JULIACA") {
                "puno"
            } else if upper.contains("HUANCAVELICA") || upper.contains("TAYACAJA") {
                "huancavelica"
            } else {
                "apurimac"
            }
        }
    }
}

pub async fn show(_user: Authenticated<User>) -> laravel::Result<Page> {
    let agencias = Agencia::query().order_by(Agencia::codigo_agencia).get().await?;
    let oficinas = Oficina::query().get().await?;
    let computadoras = Computadora::query().get().await?;
    let impresoras = Impresora::query().get().await?;
    let contabilletes = Contabillete::query().get().await?;
    let servicios = ServicioInternet::query().get().await?;

    let oficina_to_agencia: HashMap<u64, u64> = oficinas.iter().map(|o| (o.id, o.agencia_id)).collect();

    let mut oficinas_by_ag: HashMap<u64, u64> = HashMap::new();
    for o in &oficinas {
        *oficinas_by_ag.entry(o.agencia_id).or_insert(0) += 1;
    }

    let mut comp_by_ag: HashMap<u64, (u64, u64, u64, u64)> = HashMap::new();
    for pc in &computadoras {
        if let Some(&ag_id) = oficina_to_agencia.get(&pc.oficina_id) {
            let entry = comp_by_ag.entry(ag_id).or_insert((0, 0, 0, 0));
            entry.0 += 1;
            let estado = pc.estado_equipo.as_deref().unwrap_or("");
            if estado.contains("Observacion") {
                entry.2 += 1;
            } else if estado.contains("Operativo") {
                entry.1 += 1;
            } else if estado.contains("Baja") || estado.contains("Fuera") {
                entry.3 += 1;
            }
        }
    }

    let mut imp_by_ag: HashMap<u64, u64> = HashMap::new();
    for imp in &impresoras {
        if let Some(&ag_id) = oficina_to_agencia.get(&imp.oficina_id) {
            *imp_by_ag.entry(ag_id).or_insert(0) += 1;
        }
    }

    let mut cont_by_ag: HashMap<u64, u64> = HashMap::new();
    for c in &contabilletes {
        if let Some(&ag_id) = oficina_to_agencia.get(&c.oficina_id) {
            *cont_by_ag.entry(ag_id).or_insert(0) += 1;
        }
    }

    let mut srv_by_ag: HashMap<u64, u64> = HashMap::new();
    for s in &servicios {
        if let Some(&ag_id) = oficina_to_agencia.get(&s.oficina_id) {
            *srv_by_ag.entry(ag_id).or_insert(0) += 1;
        }
    }

    let mut dept_map: BTreeMap<String, DepartmentStat> = BTreeMap::new();
    for ag in agencias {
        let dept_id = department_for_agencia(&ag.codigo_agencia, &ag.nombre_agencia).to_string();
        let of_count = oficinas_by_ag.get(&ag.id).copied().unwrap_or(0);
        let (pc_total, pc_oper, pc_obs, pc_baja) = comp_by_ag.get(&ag.id).copied().unwrap_or((0, 0, 0, 0));
        let imp_count = imp_by_ag.get(&ag.id).copied().unwrap_or(0);
        let cont_count = cont_by_ag.get(&ag.id).copied().unwrap_or(0);
        let srv_count = srv_by_ag.get(&ag.id).copied().unwrap_or(0);

        let entry = dept_map.entry(dept_id.clone()).or_insert_with(|| DepartmentStat {
            department_id: dept_id,
            agencias_count: 0,
            oficinas: 0,
            computadoras: 0,
            operativas: 0,
            observacion: 0,
            baja: 0,
            impresoras: 0,
            contabilletes: 0,
            servicios: 0,
            agencias: Vec::new(),
        });

        entry.agencias_count += 1;
        entry.oficinas += of_count;
        entry.computadoras += pc_total;
        entry.operativas += pc_oper;
        entry.observacion += pc_obs;
        entry.baja += pc_baja;
        entry.impresoras += imp_count;
        entry.contabilletes += cont_count;
        entry.servicios += srv_count;
        entry.agencias.push(AgenciaStat {
            id: ag.id,
            codigo_agencia: ag.codigo_agencia,
            nombre_agencia: ag.nombre_agencia,
            oficinas: of_count,
            computadoras: pc_total,
            impresoras: imp_count,
            contabilletes: cont_count,
            servicios: srv_count,
        });
    }

    let totals = serde_json::json!({
        "departamentos_activos": dept_map.len(),
        "agencias": dept_map.values().map(|d| d.agencias_count).sum::<u64>(),
        "oficinas": oficinas.len() as u64,
        "computadoras": computadoras.len() as u64,
        "impresoras": impresoras.len() as u64,
        "contabilletes": contabilletes.len() as u64,
        "servicios": servicios.len() as u64,
    });

    let departments: Vec<DepartmentStat> = dept_map.into_values().collect();

    Ok(inertia::render("MapaPeru", props! { departments, totals }))
}
