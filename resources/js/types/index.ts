export interface AuthUser {
    id: number;
    name: string;
    email: string;
}

export interface SharedProps {
    name: string;
    auth: {
        user: AuthUser | null;
    };
    status?: string | null;
    errors?: Record<string, string>;
    [key: string]: unknown;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    page?: number | null;
    active: boolean;
}

export interface Paginator<T> {
    current_page: number;
    data: T[];
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: PaginationLink[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}

export interface Agencia {
    id: number;
    codigo_agencia: string;
    nombre_agencia: string;
}

export interface Oficina {
    id: number;
    nombre_oficina: string | null;
    agencia_id: number;
    agencia?: Agencia;
}

export interface Marca {
    id: number;
    nombre_marca: string;
}

export interface Modelo {
    id: number;
    nombre_modelo: string;
    marca_id: number;
    marca?: Marca;
}

export interface TipoEquipo {
    id: number;
    nombre_tipo: string;
}

export interface Hardware {
    id: number;
    procesador: string | null;
    ram_gb: number | null;
    almacenamiento_gb: number | null;
    tipo_almacenamiento: string | null;
}

export interface SistemaOperativo {
    id: number;
    nombre_so: string | null;
    edicion: string | null;
    version: string | null;
}

export interface Responsable {
    id: number;
    dni: string | null;
    nombre_responsable: string;
    cargo: string | null;
    oficina_id: number | null;
    oficina?: Oficina | null;
    computadoras?: Computadora[];
    impresoras?: Impresora[];
    contabilletes?: Contabillete[];
}

export interface Computadora {
    id: number;
    nombre_dispositivo: string;
    numero_serie: string | null;
    direccion_ip: string | null;
    direccion_mac: string | null;
    fecha_adquisicion: string | null;
    estado_equipo: string | null;
    observacion: string | null;
    copias_seguridad: string | null;
    depreciacion_anual: string | null;
    programas_instalados: string | null;
    licencias: string | null;
    vpn_cusco: string | null;
    vpn_abancay: string | null;
    antivirus: string | null;
    oficina_id: number;
    tipoequipo_id: number;
    hardware_id: number;
    modelo_id: number;
    sistemaoperativo_id: number;
    responsable_id: number | null;
    oficina?: Oficina;
    tipo_equipo?: TipoEquipo;
    hardware?: Hardware;
    modelo?: Modelo;
    sistema_operativo?: SistemaOperativo;
    responsable?: Responsable | null;
}

export interface Impresora {
    id: number;
    oficina_id: number;
    tipo_impresora: string;
    marca_id: number | null;
    modelo_id: number | null;
    fecha_adquisicion: string | null;
    serie_impresora: string;
    responsable_id: number | null;
    tipo_conexion: string | null;
    nombre_host: string | null;
    direccion_ip: string | null;
    estado_impresora: string | null;
    velocidad_impresion: string | null;
    modelo_consumible: string | null;
    tipo_consumible: string | null;
    cantidad_impresion: number | null;
    capacidad_impresion: number | null;
    cantidad_escaneo: number | null;
    cantidad_mantenimientos: number;
    cantidad_fallos: number;
    oficina?: Oficina;
    marca?: Marca | null;
    modelo?: Modelo | null;
    responsable?: Responsable | null;
}

export interface Contabillete {
    id: number;
    oficina_id: number;
    tipo_contabilletes: string;
    marca_id: number | null;
    modelo_id: number | null;
    fecha_adquisicion: string | null;
    serie_contabilletes: string;
    responsable_id: number | null;
    velocidad_contabilletes: string | null;
    capacidad_tolva: number | null;
    capacidad_bandeja: number | null;
    tipo_deteccion: string | null;
    pantalla_contabilletes: string | null;
    estado_contabilletes: string | null;
    oficina?: Oficina;
    marca?: Marca | null;
    modelo?: Modelo | null;
    responsable?: Responsable | null;
}

export interface Mantenimiento {
    id: number;
    mantenible_type: string;
    mantenible_id: number;
    tecnico_id: number | null;
    tipo_mantenimiento: string;
    fecha_mantenimiento: string;
    descripcion_mantenimiento: string;
    fallas_detectadas: string | null;
    soluciones_aplicadas: string | null;
    observaciones: string | null;
    tecnico?: AuthUser | null;
}

export interface InformeImpresora {
    id: number;
    impresora_id: number;
    fecha_informe: string;
    tecnico_nombre: string | null;
    tecnico_id: number | null;
    tipo_informe: string;
    incidencias: string | null;
    procedimientos: string[] | null;
    descripcion_problema: string | null;
    diagnostico: string | null;
    acciones_realizadas: string | null;
    contador_copias: number | null;
    imagen_01_path: string | null;
    imagen_01_caption: string | null;
    imagen_02_path: string | null;
    imagen_02_caption: string | null;
    recomendaciones: string | null;
    estado_equipo: string;
    en_garantia: boolean;
    observaciones: string | null;
    impresora?: Impresora;
}

export interface ServicioInternet {
    id: number;
    oficina_id: number;
    direccion: string | null;
    coordenada: string | null;
    megas_contratado: string;
    tipo_instalacion: string | null;
    nombre_proveedor: string;
    telefono_proveedor: string | null;
    contrasena_router: string | null;
    nombre_wifi: string | null;
    contrasena_wifi: string | null;
    direccion_ip: string | null;
    oficina?: Oficina;
}

export interface Incidencia {
    id: number;
    tipo: string | null;
    modulo: string | null;
    problema: string | null;
    descripcion: string | null;
    solucion: string | null;
    usuario_afectado: string | null;
    agencia: string | null;
    agencia_id: number | null;
    sub_agencia: string | null;
    oficina_id: number | null;
    prioridad: string | null;
    estado: string;
    atendido_por: number;
    created_at: string | null;
    tecnico?: AuthUser;
    agencia_rel?: Agencia | null;
    oficina_rel?: Oficina | null;
}

export interface BitacoraCambio {
    id: number;
    user_id: number | null;
    modelo_type: string;
    modelo_id: number;
    accion: string;
    datos_anteriores: Record<string, unknown> | null;
    datos_nuevos: Record<string, unknown> | null;
    ip_address: string | null;
    created_at: string;
    user?: AuthUser | null;
}
