use laravel::db::Builder;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Dates;
use laravel::time::civil::Date;
use serde::Serialize;

use crate::actions::mantenimientos;
use crate::models::{
    Agencia, Computadora, ESTADOS_ACTIVO, Hardware, Marca, Modelo, OPCIONES_VPN, Oficina, Responsable,
    SistemaOperativo, TIPOS_MANTENIMIENTO, TipoEquipo, User,
};

#[laravel::query]
#[derive(Clone, Serialize)]
pub struct ComputadoraFilters {
    pub search: Option<String>,
    pub serie: Option<String>,
    pub q: Option<String>,
    pub oficina_id: Option<u64>,
    pub agencia_id: Option<u64>,
    pub estado_equipo: Option<String>,
}

impl ComputadoraFilters {
    pub fn term(&self) -> Option<&str> {
        self.q
            .as_deref()
            .or(self.search.as_deref())
            .or(self.serie.as_deref())
            .map(str::trim)
            .filter(|s| !s.is_empty())
    }
}

#[laravel::input(fills = Computadora)]
#[validate(authenticated)]
pub struct StoreComputadora {
    #[validate(required, max_length(100))]
    pub nombre_dispositivo: String,
    #[validate(max_length(100), unique(Computadora::numero_serie))]
    pub numero_serie: Option<String>,
    #[validate(max_length(45))]
    pub direccion_ip: Option<String>,
    #[validate(max_length(17))]
    pub direccion_mac: Option<String>,
    pub fecha_adquisicion: Option<Date>,
    #[validate(
        required,
        one_of([
            "Operativo",
            "Operativo con Observacion",
            "En mantenimiento",
            "Fuera de servicio",
            "Baja",
        ])
    )]
    pub estado_equipo: String,
    #[validate(required, exists(Oficina::id))]
    pub oficina_id: u64,
    #[validate(required, exists(TipoEquipo::id))]
    pub tipoequipo_id: u64,
    #[validate(required, exists(Hardware::id))]
    pub hardware_id: u64,
    #[validate(required, exists(Modelo::id))]
    pub modelo_id: u64,
    #[validate(required, exists(SistemaOperativo::id))]
    pub sistemaoperativo_id: u64,
    #[validate(exists(Responsable::id))]
    pub responsable_id: Option<u64>,
    #[validate(one_of(["Sí", "No", "Si", "no", "si"]))]
    pub vpn_cusco: Option<String>,
    #[validate(one_of(["Sí", "No", "Si", "no", "si"]))]
    pub vpn_abancay: Option<String>,
    #[validate(max_length(100))]
    pub antivirus: Option<String>,
    pub depreciacion_anual: Option<Decimal>,
    pub programas_instalados: Option<String>,
    pub licencias: Option<String>,
    pub copias_seguridad: Option<String>,
    pub observacion: Option<String>,
}

#[laravel::input(fills = Computadora)]
#[validate(authenticated)]
pub struct UpdateComputadora {
    #[validate(required, max_length(100))]
    pub nombre_dispositivo: String,
    #[validate(max_length(100), unique(Computadora::numero_serie, ignore = route))]
    pub numero_serie: Option<String>,
    #[validate(max_length(45))]
    pub direccion_ip: Option<String>,
    #[validate(max_length(17))]
    pub direccion_mac: Option<String>,
    pub fecha_adquisicion: Option<Date>,
    #[validate(
        required,
        one_of([
            "Operativo",
            "Operativo con Observacion",
            "En mantenimiento",
            "Fuera de servicio",
            "Baja",
        ])
    )]
    pub estado_equipo: String,
    #[validate(required, exists(Oficina::id))]
    pub oficina_id: u64,
    #[validate(required, exists(TipoEquipo::id))]
    pub tipoequipo_id: u64,
    #[validate(required, exists(Hardware::id))]
    pub hardware_id: u64,
    #[validate(required, exists(Modelo::id))]
    pub modelo_id: u64,
    #[validate(required, exists(SistemaOperativo::id))]
    pub sistemaoperativo_id: u64,
    #[validate(exists(Responsable::id))]
    pub responsable_id: Option<u64>,
    #[validate(one_of(["Sí", "No", "Si", "no", "si"]))]
    pub vpn_cusco: Option<String>,
    #[validate(one_of(["Sí", "No", "Si", "no", "si"]))]
    pub vpn_abancay: Option<String>,
    #[validate(max_length(100))]
    pub antivirus: Option<String>,
    pub depreciacion_anual: Option<Decimal>,
    pub programas_instalados: Option<String>,
    pub licencias: Option<String>,
    pub copias_seguridad: Option<String>,
    pub observacion: Option<String>,
}

pub fn apply_filters(mut query: Builder<Computadora>, filters: &ComputadoraFilters) -> Builder<Computadora> {
    if let Some(term) = filters.term() {
        let resp_ids = Responsable::query()
            .filter(Responsable::nombre_responsable.contains(term))
            .select_column(Responsable::id);
        let marca_ids = Marca::query()
            .filter(Marca::nombre_marca.contains(term))
            .select_column(Marca::id);
        let modelo_ids = Modelo::query()
            .filter(Modelo::nombre_modelo.contains(term) | Modelo::marca_id.is_in(marca_ids))
            .select_column(Modelo::id);
        let tipo_ids = TipoEquipo::query()
            .filter(TipoEquipo::nombre_tipo.contains(term))
            .select_column(TipoEquipo::id);

        query = query.filter(
            Computadora::numero_serie.contains(term)
                | Computadora::nombre_dispositivo.contains(term)
                | Computadora::direccion_ip.contains(term)
                | Computadora::direccion_mac.contains(term)
                | Computadora::responsable_id.is_in(resp_ids)
                | Computadora::modelo_id.is_in(modelo_ids)
                | Computadora::tipoequipo_id.is_in(tipo_ids),
        );
    }

    if let Some(oficina_id) = filters.oficina_id {
        query = query.filter(Computadora::oficina_id.eq(oficina_id));
    }

    if let Some(agencia_id) = filters.agencia_id {
        let oficinas_agencia = Oficina::query()
            .filter(Oficina::agencia_id.eq(agencia_id))
            .select_column(Oficina::id);
        query = query.filter(Computadora::oficina_id.is_in(oficinas_agencia));
    }

    if let Some(estado) = filters.estado_equipo.as_deref().filter(|s| !s.is_empty()) {
        query = query.filter(Computadora::estado_equipo.eq(estado));
    }

    query
}

pub async fn index(_user: Authenticated<User>, Query(filters): Query<ComputadoraFilters>) -> laravel::Result<Page> {
    let base = Computadora::query().with((
        Computadora::oficina.with(Oficina::agencia),
        Computadora::tipo_equipo,
        Computadora::hardware,
        Computadora::modelo.with(Modelo::marca),
        Computadora::sistema_operativo,
        Computadora::responsable,
    ));

    let equipos = apply_filters(base, &filters)
        .order_by(Computadora::id.desc())
        .paginate(12)
        .await?
        .appends(&filters);

    let equipo_ids = equipos.items().iter().map(|e| e.id).collect();
    let mantenimientos_map = mantenimientos::grouped_for("equipo", equipo_ids).await?;

    let agencias = Agencia::query().order_by(Agencia::nombre_agencia).get().await?;
    let oficinas = Oficina::query()
        .with(Oficina::agencia)
        .order_by(Oficina::nombre_oficina)
        .get()
        .await?;
    let tipos = TipoEquipo::query().order_by(TipoEquipo::nombre_tipo).get().await?;
    let hardwares = Hardware::query().order_by(Hardware::id.desc()).get().await?;
    let modelos = Modelo::query()
        .with(Modelo::marca)
        .order_by(Modelo::nombre_modelo)
        .get()
        .await?;
    let sistemas = SistemaOperativo::query()
        .order_by(SistemaOperativo::nombre_so)
        .get()
        .await?;
    let responsables = Responsable::query()
        .order_by(Responsable::nombre_responsable)
        .get()
        .await?;
    let tecnicos = User::query().order_by(User::name).get().await?;
    let hoy = laravel::now().format("%Y-%m-%d");

    Ok(inertia::render(
        "Assets/Computadoras",
        props! {
            equipos,
            mantenimientos_map,
            filters,
            agencias,
            oficinas,
            tipos,
            hardwares,
            modelos,
            sistemas,
            responsables,
            tecnicos,
            hoy,
            tipos_mantenimiento => TIPOS_MANTENIMIENTO,
            estados => ESTADOS_ACTIVO,
            opciones_vpn => OPCIONES_VPN,
        },
    ))
}

pub async fn store(Valid(mut form): Valid<StoreComputadora>) -> laravel::Result<Redirect> {
    form.vpn_cusco = Some(normalize_vpn(form.vpn_cusco.as_deref()));
    form.vpn_abancay = Some(normalize_vpn(form.vpn_abancay.as_deref()));

    create!(Computadora { ..form }).await?;
    inertia::flash("toast", "Equipo registrado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn update(
    mut computadora: Computadora,
    Valid(mut form): Valid<UpdateComputadora>,
) -> laravel::Result<Redirect> {
    form.vpn_cusco = Some(normalize_vpn(form.vpn_cusco.as_deref()));
    form.vpn_abancay = Some(normalize_vpn(form.vpn_abancay.as_deref()));

    update!(computadora { ..form }).await?;
    inertia::flash("toast", "Equipo actualizado correctamente.")?;

    Ok(redirect!(index))
}

pub async fn destroy(_user: Authenticated<User>, computadora: Computadora) -> laravel::Result<Redirect> {
    computadora.delete().await?;
    inertia::flash("toast", "Equipo eliminado correctamente.")?;

    Ok(redirect!(index))
}

fn normalize_vpn(value: Option<&str>) -> String {
    match value.map(|v| v.trim().to_lowercase()).as_deref() {
        Some("sí" | "si") => "Sí".to_string(),
        _ => "No".to_string(),
    }
}
