import { Form, router, usePage } from '@inertiajs/react';
import {
    Building2,
    Calendar,
    Cpu,
    Eye,
    FileDown,
    FileText,
    HardDrive,
    History,
    KeyRound,
    Laptop,
    Loader2,
    MapPin,
    Monitor,
    Network,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    ShieldCheck,
    Tag,
    Trash2,
    User,
    Wrench,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { formatDateDMY } from '../../components/HojaVidaLayout';
import { highlightMatch } from '../../components/highlightMatch';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import StatusBadge from '../../components/StatusBadge';
import { usePermissions } from '../../hooks/usePermissions';
import { useReactiveFilters } from '../../hooks/useReactiveFilters';
import AdminLayout from '../../layouts/AdminLayout';
import FormSelect from '../../components/FormSelect';
import type {
    Agencia,
    AuthUser,
    Computadora,
    Hardware,
    Mantenimiento,
    Modelo,
    Oficina,
    Paginator,
    Responsable,
    SharedProps,
    SistemaOperativo,
    TipoEquipo,
} from '../../types';

interface SugerenciaItem {
    id: number;
    serie: string | null;
    value: string;
    nombre: string;
    marca_modelo: string;
    responsable: string;
    oficina: string;
    estado: string | null;
}

interface Props {
    equipos: Paginator<Computadora>;
    mantenimientos_map?: Record<string, Mantenimiento[]>;
    filters: {
        search?: string | null;
        oficina_id?: number | null;
        agencia_id?: number | null;
        estado_equipo?: string | null;
    };
    agencias: Agencia[];
    oficinas: Oficina[];
    tipos: TipoEquipo[];
    hardwares: Hardware[];
    modelos: Modelo[];
    sistemas: SistemaOperativo[];
    responsables: Responsable[];
    tecnicos?: AuthUser[];
    hoy?: string;
    tipos_mantenimiento?: string[];
    estados: string[];
    opciones_vpn: string[];
}

const DEFAULT_CREATE_LICENCIAS = 'Windows y ESET Endpoint Security';
const DEFAULT_CREATE_BACKUPS = 'La información se almacena en la partición disco local D';
const DEFAULT_CREATE_PROGRAMAS =
    'ESET Endpoint Security, Office Profesional Plus 2021, Anydesk, 7zip, Zoom, pdf24, navegadores, LibreOffice, accesos unificados, financial 2.5';

function getDeviceIconConfig(tipoNombre?: string | null) {
    const lower = (tipoNombre ?? '').toLowerCase();
    if (lower.includes('laptop') || lower.includes('notebook')) {
        return { Icon: Laptop, boxClass: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80' };
    }
    if (lower.includes('all in one') || lower.includes('aio')) {
        return { Icon: Monitor, boxClass: 'bg-teal-50 text-teal-700 ring-1 ring-teal-200/80' };
    }
    if (lower.includes('mini') || lower.includes('tiny')) {
        return { Icon: Cpu, boxClass: 'bg-slate-100 text-slate-800 ring-1 ring-slate-300/80' };
    }
    return { Icon: Monitor, boxClass: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/80' };
}

export default function Computadoras({
    equipos,
    mantenimientos_map = {},
    filters,
    agencias,
    oficinas,
    tipos,
    hardwares,
    modelos,
    sistemas,
    responsables,
    tecnicos = [],
    hoy,
    tipos_mantenimiento = ['Preventivo', 'Correctivo'],
    estados,
    opciones_vpn,
}: Props) {
    const { props: sharedProps } = usePage<SharedProps>();
    const currentUser = sharedProps.auth?.user;
    const { can } = usePermissions();
    const canManage = can('computadoras.manage');
    const canMantenimiento = can('mantenimientos.manage');

    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Computadora | null>(null);
    const [viewing, setViewing] = useState<Computadora | null>(null);
    const [registeringMant, setRegisteringMant] = useState<Computadora | null>(null);
    const [viewingHistorial, setViewingHistorial] = useState<Computadora | null>(null);

    const [search, setSearch] = useState(filters.search ?? '');
    const [agenciaId, setAgenciaId] = useState(filters.agencia_id?.toString() ?? '');
    const [oficinaId, setOficinaId] = useState(filters.oficina_id?.toString() ?? '');
    const [estadoEquipo, setEstadoEquipo] = useState(filters.estado_equipo ?? '');

    const [suggestions, setSuggestions] = useState<SugerenciaItem[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedSuggestionIdx, setSelectedSuggestionIdx] = useState(-1);
    const searchWrapRef = useRef<HTMLDivElement | null>(null);
    const suggestTimerRef = useRef<number | null>(null);

    const { apply, applyDebounced, reset, loading } = useReactiveFilters('/computadoras');

    const defaultToday = hoy ?? new Date().toISOString().slice(0, 10);

    const getMantenimientos = (equipoId: number): Mantenimiento[] => mantenimientos_map[String(equipoId)] ?? [];

    useEffect(() => {
        const onDocClick = (e: MouseEvent) => {
            if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', onDocClick);
        return () => document.removeEventListener('mousedown', onDocClick);
    }, []);

    const fetchSuggestions = (term: string, agId: string, ofId: string, est: string) => {
        if (suggestTimerRef.current) {
            window.clearTimeout(suggestTimerRef.current);
        }
        const clean = term.trim();
        if (!clean) {
            setSuggestions([]);
            setShowSuggestions(false);
            setSelectedSuggestionIdx(-1);
            return;
        }

        suggestTimerRef.current = window.setTimeout(() => {
            const qs = new URLSearchParams({ q: clean });
            if (agId) qs.set('agencia_id', agId);
            if (ofId) qs.set('oficina_id', ofId);
            if (est) qs.set('estado_equipo', est);

            fetch(`/computadoras/sugerencias?${qs.toString()}`, {
                headers: { Accept: 'application/json' },
            })
                .then((res) => (res.ok ? (res.json() as Promise<SugerenciaItem[]>) : Promise.resolve([])))
                .then((items) => {
                    setSuggestions(items);
                    setSelectedSuggestionIdx(-1);
                    setShowSuggestions(items.length > 0);
                })
                .catch(() => {
                    setSuggestions([]);
                    setShowSuggestions(false);
                });
        }, 150);
    };

    const pickSuggestion = (value: string) => {
        setSearch(value);
        setShowSuggestions(false);
        setSelectedSuggestionIdx(-1);
        apply({
            search: value,
            agencia_id: agenciaId,
            oficina_id: oficinaId,
            estado_equipo: estadoEquipo,
        });
    };

    const agenciaOptions = useMemo(
        () =>
            agencias.map((a) => ({
                value: String(a.id),
                label: `${a.codigo_agencia} - ${a.nombre_agencia}`,
                keywords: a.codigo_agencia,
            })),
        [agencias],
    );

    const oficinaOptions = useMemo(
        () =>
            oficinas
                .filter((o) => !agenciaId || String(o.agencia_id) === agenciaId)
                .map((o) => ({
                    value: String(o.id),
                    label: o.nombre_oficina ?? `Oficina #${o.id}`,
                    sublabel: o.agencia?.nombre_agencia,
                })),
        [agenciaId, oficinas],
    );

    const estadoOptions = useMemo(() => estados.map((s) => ({ value: s, label: s })), [estados]);

    const hasFilters = Boolean(search || agenciaId || oficinaId || estadoEquipo);

    const queryParams = new URLSearchParams();
    if (search) queryParams.set('search', search);
    if (agenciaId) queryParams.set('agencia_id', agenciaId);
    if (oficinaId) queryParams.set('oficina_id', oficinaId);
    if (estadoEquipo) queryParams.set('estado_equipo', estadoEquipo);
    const exportUrl = `/computadoras-export/excel?${queryParams.toString()}`;

    const reapplyFiltersIfNeeded = () => {
        if (hasFilters) {
            apply({
                search,
                agencia_id: agenciaId,
                oficina_id: oficinaId,
                estado_equipo: estadoEquipo,
            });
        }
    };

    const handleReset = () => {
        setSearch('');
        setAgenciaId('');
        setOficinaId('');
        setEstadoEquipo('');
        setSuggestions([]);
        setShowSuggestions(false);
        reset();
    };

    const viewingMants = viewing ? getMantenimientos(viewing.id) : [];
    const historialMants = viewingHistorial ? getMantenimientos(viewingHistorial.id) : [];

    return (
        <AdminLayout title="Gestión de Equipos · Computadoras">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                {canManage && (
                    <div className="mb-4 flex flex-wrap items-center justify-end gap-2.5">
                        <a
                            href={exportUrl}
                            className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                        >
                            ⬇ Exportar CSV / Excel
                        </a>
                        <button
                            type="button"
                            onClick={() => {
                                setEditing(null);
                                setCreating(true);
                            }}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-700"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Nueva Computadora
                        </button>
                    </div>
                )}

                {/* Buscador con Autocompletado en vivo y Filtros */}
                <div className="mb-5 flex flex-wrap items-center gap-2.5">
                    <div ref={searchWrapRef} className="relative min-w-60 flex-1">
                        {loading ? (
                            <Loader2 className="theme-icon-active pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 animate-spin" />
                        ) : (
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        )}
                        <input
                            value={search}
                            onFocus={() => {
                                if (suggestions.length > 0 && search.trim().length > 0) {
                                    setShowSuggestions(true);
                                }
                            }}
                            onChange={(e) => {
                                const val = e.target.value;
                                setSearch(val);
                                applyDebounced({
                                    search: val,
                                    agencia_id: agenciaId,
                                    oficina_id: oficinaId,
                                    estado_equipo: estadoEquipo,
                                });
                                fetchSuggestions(val, agenciaId, oficinaId, estadoEquipo);
                            }}
                            onKeyDown={(e) => {
                                if (!showSuggestions || suggestions.length === 0) return;
                                if (e.key === 'ArrowDown') {
                                    e.preventDefault();
                                    setSelectedSuggestionIdx((prev) => (prev + 1) % suggestions.length);
                                } else if (e.key === 'ArrowUp') {
                                    e.preventDefault();
                                    setSelectedSuggestionIdx(
                                        (prev) => (prev - 1 + suggestions.length) % suggestions.length,
                                    );
                                } else if (e.key === 'Enter' && selectedSuggestionIdx >= 0) {
                                    e.preventDefault();
                                    const picked = suggestions[selectedSuggestionIdx];
                                    if (picked) pickSuggestion(picked.value);
                                } else if (e.key === 'Escape') {
                                    setShowSuggestions(false);
                                }
                            }}
                            placeholder="Por serie, nombre, marca, IP, MAC, responsable..."
                            autoComplete="off"
                            className="w-full rounded-xl border border-slate-300 py-2 pr-8 pl-9 text-xs outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    setSuggestions([]);
                                    setShowSuggestions(false);
                                    apply({
                                        search: '',
                                        agencia_id: agenciaId,
                                        oficina_id: oficinaId,
                                        estado_equipo: estadoEquipo,
                                    });
                                }}
                                aria-label="Limpiar búsqueda"
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}

                        {showSuggestions && suggestions.length > 0 && (
                            <ul className="absolute top-full left-0 z-40 mt-1 max-h-72 w-full divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-300 bg-white py-1 shadow-xl">
                                {suggestions.map((item, idx) => (
                                    <li
                                        key={item.id}
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            pickSuggestion(item.value);
                                        }}
                                        className={`cursor-pointer px-3.5 py-2 text-xs transition ${
                                            idx === selectedSuggestionIdx
                                                ? 'bg-sky-50 text-sky-900'
                                                : 'hover:bg-slate-50'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-1.5 font-semibold text-slate-900">
                                                    <Monitor className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                                                    <span>{highlightMatch(item.nombre, search)}</span>
                                                    <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-700">
                                                        {highlightMatch(item.serie ?? 'S/N', search)}
                                                    </span>
                                                </div>
                                                <div className="mt-0.5 truncate text-[11px] text-slate-500">
                                                    {highlightMatch(item.marca_modelo || 'Sin modelo', search)} •{' '}
                                                    {highlightMatch(item.responsable, search)} • {item.oficina}
                                                </div>
                                            </div>
                                            {item.estado && (
                                                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                                    {item.estado}
                                                </span>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <SearchableSelect
                        value={agenciaId}
                        onChange={(val) => {
                            const validOficina =
                                val && oficinas.some((o) => String(o.id) === oficinaId && String(o.agencia_id) === val)
                                    ? oficinaId
                                    : '';
                            const nextOficina = val ? validOficina : oficinaId;
                            setAgenciaId(val);
                            setOficinaId(nextOficina);
                            apply({
                                search,
                                agencia_id: val,
                                oficina_id: nextOficina,
                                estado_equipo: estadoEquipo,
                            });
                        }}
                        options={agenciaOptions}
                        allLabel="Todas las agencias"
                        searchPlaceholder="Buscar agencia..."
                        ariaLabel="Filtrar por agencia"
                        className="w-full sm:w-52"
                    />
                    <SearchableSelect
                        value={oficinaId}
                        onChange={(val) => {
                            setOficinaId(val);
                            apply({
                                search,
                                agencia_id: agenciaId,
                                oficina_id: val,
                                estado_equipo: estadoEquipo,
                            });
                        }}
                        options={oficinaOptions}
                        allLabel="Todas las oficinas"
                        searchPlaceholder="Buscar oficina..."
                        ariaLabel="Filtrar por oficina"
                        className="w-full sm:w-52"
                    />
                    <SearchableSelect
                        value={estadoEquipo}
                        onChange={(val) => {
                            setEstadoEquipo(val);
                            apply({
                                search,
                                agencia_id: agenciaId,
                                oficina_id: oficinaId,
                                estado_equipo: val,
                            });
                        }}
                        options={estadoOptions}
                        allLabel="Todos los estados"
                        searchPlaceholder="Buscar estado..."
                        ariaLabel="Filtrar por estado"
                        className="w-full sm:w-48"
                    />
                    {hasFilters && (
                        <button
                            type="button"
                            onClick={handleReset}
                            title="Limpiar filtros"
                            aria-label="Limpiar filtros"
                            className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                        >
                            <RotateCcw className="h-4 w-4" />
                        </button>
                    )}
                </div>

                {/* Tabla compacta replicando partials/table.blade.php */}
                <div className="overflow-x-auto rounded-xl border border-slate-200/90">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                            <tr>
                                <th className="px-3.5 py-2.5">Dispositivo / Red</th>
                                <th className="px-3 py-2.5">Hardware &amp; SO</th>
                                <th className="px-3 py-2.5">Clasificación</th>
                                <th className="px-3 py-2.5">Custodia &amp; Ubicación</th>
                                <th className="px-3 py-2.5 text-center">Estado</th>
                                <th className="px-3.5 py-2.5 text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {equipos.data.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                                        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                            <Monitor className="h-6 w-6" />
                                        </div>
                                        <div className="font-semibold text-slate-700">No se encontraron equipos</div>
                                        <p className="mt-0.5 text-[11px] text-slate-400">
                                            No hay registros que coincidan con los filtros aplicados.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {equipos.data.map((eq) => {
                                const { Icon: DeviceIcon, boxClass } = getDeviceIconConfig(eq.tipo_equipo?.nombre_tipo);
                                const eqMants = getMantenimientos(eq.id);
                                const ultimoMant = eqMants[0];

                                return (
                                    <tr key={eq.id} className="transition hover:bg-slate-50/90">
                                        {/* 1. Dispositivo / Red */}
                                        <td className="px-3.5 py-2.5">
                                            <div className="flex items-center gap-2.5">
                                                <span
                                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${boxClass}`}
                                                >
                                                    <DeviceIcon className="h-4 w-4" />
                                                </span>
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="font-bold text-slate-900">
                                                            {eq.nombre_dispositivo || 'Sin Nombre'}
                                                        </span>
                                                        {eq.numero_serie && (
                                                            <span
                                                                title="Número de Serie"
                                                                className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-600"
                                                            >
                                                                {eq.numero_serie}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500">
                                                        {eq.direccion_ip ? (
                                                            <span
                                                                title="Dirección IP"
                                                                className="inline-flex items-center gap-1 rounded border border-sky-200/80 bg-sky-50/70 px-1.5 py-0.2 text-[10px] font-medium text-sky-800"
                                                            >
                                                                <Network className="h-2.5 w-2.5" />
                                                                {eq.direccion_ip}
                                                            </span>
                                                        ) : (
                                                            <span>—</span>
                                                        )}
                                                        {eq.direccion_mac && (
                                                            <span
                                                                title="Dirección MAC"
                                                                className="text-[10px] text-slate-400"
                                                            >
                                                                {eq.direccion_mac}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* 2. Hardware & SO */}
                                        <td className="px-3 py-2.5">
                                            <div
                                                className="max-w-56 truncate font-medium text-slate-800"
                                                title={eq.hardware?.procesador ?? 'Sin procesador'}
                                            >
                                                {eq.hardware?.procesador ?? 'Procesador N/A'}
                                            </div>
                                            <div className="mt-1 flex flex-wrap items-center gap-1">
                                                {eq.hardware?.ram_gb != null && (
                                                    <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700">
                                                        {eq.hardware.ram_gb} GB
                                                    </span>
                                                )}
                                                {eq.hardware?.almacenamiento_gb != null && (
                                                    <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700">
                                                        {eq.hardware.almacenamiento_gb} GB{' '}
                                                        {eq.hardware.tipo_almacenamiento ?? 'SSD'}
                                                    </span>
                                                )}
                                                {eq.sistema_operativo && (
                                                    <span
                                                        title={`${eq.sistema_operativo.nombre_so ?? ''} ${eq.sistema_operativo.edicion ?? ''} ${eq.sistema_operativo.version ?? ''}`}
                                                        className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-700"
                                                    >
                                                        {eq.sistema_operativo.nombre_so} {eq.sistema_operativo.edicion}
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        {/* 3. Clasificación */}
                                        <td className="px-3 py-2.5 whitespace-nowrap">
                                            <span className="inline-block rounded border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                                                {eq.tipo_equipo?.nombre_tipo ?? 'EQUIPO'}
                                            </span>
                                            <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                                                <Tag className="h-3 w-3 shrink-0 text-slate-400" />
                                                <span className="font-semibold text-slate-800">
                                                    {eq.modelo?.marca?.nombre_marca ?? 'N/A'}
                                                </span>
                                                <span>•</span>
                                                <span>{eq.modelo?.nombre_modelo ?? 'Estándar'}</span>
                                            </div>
                                        </td>

                                        {/* 4. Custodia & Ubicación */}
                                        <td className="px-3 py-2.5">
                                            <div className="flex max-w-52 items-center gap-1.5 truncate">
                                                <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                                <span
                                                    className="truncate font-semibold text-slate-800"
                                                    title={eq.responsable?.nombre_responsable ?? 'Sin asignar'}
                                                >
                                                    {eq.responsable?.nombre_responsable ?? 'Sin asignar'}
                                                </span>
                                            </div>
                                            <div className="mt-0.5 flex max-w-52 items-center gap-1 truncate text-[11px] text-slate-500">
                                                <MapPin className="h-3 w-3 shrink-0 text-rose-500" />
                                                <span
                                                    className="truncate"
                                                    title={`${eq.oficina?.agencia?.nombre_agencia ?? ''} / ${eq.oficina?.nombre_oficina ?? 'Sin oficina'}`}
                                                >
                                                    {eq.oficina?.agencia?.nombre_agencia && (
                                                        <strong className="font-semibold text-slate-600">
                                                            {eq.oficina.agencia.nombre_agencia} /{' '}
                                                        </strong>
                                                    )}
                                                    {eq.oficina?.nombre_oficina ?? 'Sin oficina'}
                                                </span>
                                            </div>
                                        </td>

                                        {/* 5. Estado & Fecha Mant./Compra */}
                                        <td className="px-3 py-2.5 text-center whitespace-nowrap">
                                            <StatusBadge status={eq.estado_equipo} />
                                            {ultimoMant?.fecha_mantenimiento ? (
                                                <div
                                                    title="Último Mantenimiento"
                                                    className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-slate-500"
                                                >
                                                    <Wrench className="h-2.5 w-2.5 text-slate-400" />
                                                    {formatDateDMY(ultimoMant.fecha_mantenimiento)}
                                                </div>
                                            ) : eq.fecha_adquisicion ? (
                                                <div
                                                    title="Fecha de Adquisición"
                                                    className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-slate-500"
                                                >
                                                    <Calendar className="h-2.5 w-2.5 text-slate-400" />
                                                    {formatDateDMY(eq.fecha_adquisicion)}
                                                </div>
                                            ) : null}
                                        </td>

                                        {/* 6. Acciones Compactas (tal cual Andespc) */}
                                        <td className="px-3.5 py-2.5 text-center whitespace-nowrap">
                                            <div className="inline-flex items-center divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs">
                                                <button
                                                    type="button"
                                                    onClick={() => setViewing(eq)}
                                                    title="Ver Ficha Técnica Completa"
                                                    aria-label="Ver Ficha Técnica Completa"
                                                    className="cursor-pointer p-1.5 text-sky-600 transition hover:bg-sky-50"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                </button>
                                                {canManage && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditing(eq)}
                                                        title="Editar Especificaciones"
                                                        aria-label="Editar Especificaciones"
                                                        className="cursor-pointer p-1.5 text-amber-600 transition hover:bg-amber-50"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </button>
                                                )}
                                                {canMantenimiento && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setRegisteringMant(eq)}
                                                        title="Registrar Mantenimiento"
                                                        aria-label="Registrar Mantenimiento"
                                                        className="cursor-pointer p-1.5 text-emerald-600 transition hover:bg-emerald-50"
                                                    >
                                                        <Wrench className="h-3.5 w-3.5" />
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => setViewingHistorial(eq)}
                                                    title={`Historial de Intervenciones (${eqMants.length})`}
                                                    aria-label="Historial de Intervenciones"
                                                    className="cursor-pointer p-1.5 text-slate-600 transition hover:bg-slate-100"
                                                >
                                                    <History className="h-3.5 w-3.5" />
                                                </button>
                                                <a
                                                    href={`/computadoras/${eq.id}/hoja-vida`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    title="Ver Hoja de Vida (Formato Oficial A4)"
                                                    aria-label="Ver Hoja de Vida"
                                                    className="p-1.5 text-amber-700 transition hover:bg-amber-50"
                                                >
                                                    <FileText className="h-3.5 w-3.5" />
                                                </a>
                                                <a
                                                    href={`/computadoras/${eq.id}/hoja-vida?print=1`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    title="Generar / Descargar Hoja de Vida (PDF)"
                                                    aria-label="Descargar Hoja de Vida PDF"
                                                    className="p-1.5 text-rose-600 transition hover:bg-rose-50"
                                                >
                                                    <FileDown className="h-3.5 w-3.5" />
                                                </a>
                                                {canManage && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (
                                                                confirm(
                                                                    `¿Eliminar computadora "${eq.nombre_dispositivo}" de forma permanente?`,
                                                                )
                                                            ) {
                                                                router.delete(`/computadoras/${eq.id}`, {
                                                                    preserveScroll: true,
                                                                    onSuccess: reapplyFiltersIfNeeded,
                                                                });
                                                            }
                                                        }}
                                                        title="Eliminar Computadora"
                                                        aria-label="Eliminar Computadora"
                                                        className="cursor-pointer p-1.5 text-rose-600 transition hover:bg-rose-50"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <Pagination links={equipos.links} total={equipos.total} from={equipos.from} to={equipos.to} />
            </div>

            {/* ========================================================================
                MODAL 1: Ver Ficha Técnica Completa (partials/modal-show.blade.php)
               ======================================================================== */}
            <Modal
                open={viewing !== null}
                title={
                    viewing
                        ? `${viewing.nombre_dispositivo} · S/N: ${viewing.numero_serie || 'N/A'} • ${viewing.oficina?.nombre_oficina ?? 'Sin oficina'}`
                        : 'Detalle de Equipo'
                }
                onClose={() => setViewing(null)}
                maxWidth="4xl"
            >
                {viewing && (
                    <div className="space-y-3.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
                            <div className="font-semibold text-slate-700">
                                {viewing.tipo_equipo?.nombre_tipo ?? 'Equipo'} ·{' '}
                                <span className="text-slate-900">
                                    {viewing.modelo?.marca?.nombre_marca} {viewing.modelo?.nombre_modelo}
                                </span>
                            </div>
                            <StatusBadge status={viewing.estado_equipo} />
                        </div>

                        <div className="grid gap-3 md:grid-cols-2">
                            {/* Hardware y Rendimiento */}
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-sky-700 uppercase">
                                    <Cpu className="h-3.5 w-3.5" />
                                    Hardware y Rendimiento
                                </div>
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
                                        <span className="text-slate-500">CPU:</span>
                                        <span className="ml-2 truncate font-bold text-slate-900">
                                            {viewing.hardware?.procesador ?? 'N/A'}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-1.5 text-center">
                                        <div className="rounded-lg bg-slate-50 p-1.5">
                                            <span className="block text-[11px] text-slate-500">RAM</span>
                                            <span className="mt-0.5 inline-block rounded bg-sky-100 px-2 py-0.5 font-bold text-sky-800">
                                                {viewing.hardware?.ram_gb ?? 0} GB
                                            </span>
                                        </div>
                                        <div className="rounded-lg bg-slate-50 p-1.5">
                                            <span className="block text-[11px] text-slate-500">Disco</span>
                                            <span className="mt-0.5 inline-block rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                                                {viewing.hardware?.almacenamiento_gb ?? 0} GB{' '}
                                                {viewing.hardware?.tipo_almacenamiento ?? ''}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
                                        <span className="text-slate-500">S.O.:</span>
                                        <span className="ml-2 truncate font-semibold text-slate-900">
                                            {[
                                                viewing.sistema_operativo?.nombre_so,
                                                viewing.sistema_operativo?.edicion,
                                                viewing.sistema_operativo?.version,
                                            ]
                                                .filter(Boolean)
                                                .join(' ') || 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Red y Conectividad */}
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-cyan-700 uppercase">
                                    <Network className="h-3.5 w-3.5" />
                                    Red y Conectividad
                                </div>
                                <div className="space-y-1.5">
                                    <div className="grid grid-cols-2 gap-1.5">
                                        <div className="rounded-lg bg-slate-50 p-2">
                                            <span className="block text-[11px] text-slate-500">IP</span>
                                            <span className="font-mono font-bold text-slate-900">
                                                {viewing.direccion_ip || 'No asignada'}
                                            </span>
                                        </div>
                                        <div className="rounded-lg bg-slate-50 p-2">
                                            <span className="block text-[11px] text-slate-500">MAC</span>
                                            <span className="block truncate font-mono font-bold text-slate-900">
                                                {viewing.direccion_mac || 'N/A'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-1.5 text-center">
                                        <div className="rounded-lg bg-slate-50 p-1.5">
                                            <span className="block text-[11px] text-slate-500">VPN Cusco</span>
                                            <span
                                                className={`mt-0.5 inline-block rounded px-2 py-0.5 text-[11px] font-bold ${
                                                    viewing.vpn_cusco === 'Sí'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : 'bg-slate-200 text-slate-700'
                                                }`}
                                            >
                                                {viewing.vpn_cusco || 'No'}
                                            </span>
                                        </div>
                                        <div className="rounded-lg bg-slate-50 p-1.5">
                                            <span className="block text-[11px] text-slate-500">VPN Abancay</span>
                                            <span
                                                className={`mt-0.5 inline-block rounded px-2 py-0.5 text-[11px] font-bold ${
                                                    viewing.vpn_abancay === 'Sí'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : 'bg-slate-200 text-slate-700'
                                                }`}
                                            >
                                                {viewing.vpn_abancay || 'No'}
                                            </span>
                                        </div>
                                        <div className="rounded-lg bg-slate-50 p-1.5">
                                            <span className="block text-[11px] text-slate-500">Antivirus</span>
                                            <span className="mt-0.5 block truncate rounded bg-cyan-100 px-1.5 py-0.5 text-[11px] font-bold text-cyan-900">
                                                {viewing.antivirus || 'N/R'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Asignación y Ubicación */}
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-700 uppercase">
                                    <Building2 className="h-3.5 w-3.5" />
                                    Asignación y Ubicación
                                </div>
                                <div className="space-y-1.5">
                                    <div className="grid grid-cols-2 gap-1.5">
                                        <div className="rounded-lg bg-slate-50 p-2">
                                            <span className="block text-[11px] text-slate-500">Oficina / Agencia</span>
                                            <span className="block truncate font-semibold text-slate-900">
                                                {viewing.oficina?.nombre_oficina ?? 'N/A'} (
                                                {viewing.oficina?.agencia?.nombre_agencia ?? 'N/A'})
                                            </span>
                                        </div>
                                        <div className="rounded-lg bg-slate-50 p-2">
                                            <span className="block text-[11px] text-slate-500">Responsable</span>
                                            <span className="block truncate font-semibold text-slate-900">
                                                {viewing.responsable?.nombre_responsable ?? 'Sin asignar'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-1.5 text-center">
                                        <div className="rounded-lg bg-slate-50 p-1.5">
                                            <span className="block text-[11px] text-slate-500">Adquisición</span>
                                            <span className="font-semibold text-slate-900">
                                                {formatDateDMY(viewing.fecha_adquisicion)}
                                            </span>
                                        </div>
                                        <div className="rounded-lg bg-slate-50 p-1.5">
                                            <span className="block text-[11px] text-slate-500">Últ. Mant.</span>
                                            <span className="font-semibold text-slate-900">
                                                {formatDateDMY(viewingMants[0]?.fecha_mantenimiento)}
                                            </span>
                                        </div>
                                        <div className="rounded-lg bg-slate-50 p-1.5">
                                            <span className="block text-[11px] text-slate-500">Deprec.</span>
                                            <span className="font-semibold text-slate-900">
                                                {viewing.depreciacion_anual ? `${viewing.depreciacion_anual}%` : 'N/A'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Software y Notas */}
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase">
                                    <HardDrive className="h-3.5 w-3.5" />
                                    Software y Notas
                                </div>
                                <div className="grid grid-cols-2 gap-1.5">
                                    <div className="rounded-lg bg-slate-50 p-2">
                                        <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                                            <Monitor className="h-3 w-3 text-sky-600" />
                                            Programas
                                        </span>
                                        <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">
                                            {viewing.programas_instalados || 'Ninguno'}
                                        </div>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 p-2">
                                        <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                                            <KeyRound className="h-3 w-3 text-amber-600" />
                                            Licencias
                                        </span>
                                        <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">
                                            {viewing.licencias || 'Ninguna'}
                                        </div>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 p-2">
                                        <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                                            <ShieldCheck className="h-3 w-3 text-emerald-600" />
                                            Backups
                                        </span>
                                        <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">
                                            {viewing.copias_seguridad || 'Ninguno'}
                                        </div>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 p-2">
                                        <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                                            <FileText className="h-3 w-3 text-cyan-600" />
                                            Observaciones
                                        </span>
                                        <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">
                                            {viewing.observacion || 'Sin observaciones'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Últimos Mantenimientos */}
                        {viewingMants.length > 0 && (
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-sky-700 uppercase">
                                    <History className="h-3.5 w-3.5" />
                                    Últimos Mantenimientos ({viewingMants.length})
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-slate-50 text-slate-600">
                                            <tr>
                                                <th className="px-2.5 py-1.5">Fecha</th>
                                                <th className="px-2.5 py-1.5">Tipo</th>
                                                <th className="px-2.5 py-1.5">Descripción</th>
                                                <th className="px-2.5 py-1.5">Técnico</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {viewingMants.slice(0, 3).map((mant) => (
                                                <tr key={mant.id}>
                                                    <td className="px-2.5 py-1.5 font-medium whitespace-nowrap">
                                                        {formatDateDMY(mant.fecha_mantenimiento)}
                                                    </td>
                                                    <td className="px-2.5 py-1.5">
                                                        <span
                                                            className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold ${
                                                                mant.tipo_mantenimiento === 'Preventivo'
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : 'bg-amber-100 text-amber-900'
                                                            }`}
                                                        >
                                                            {mant.tipo_mantenimiento}
                                                        </span>
                                                    </td>
                                                    <td className="max-w-xs truncate px-2.5 py-1.5">
                                                        {mant.descripcion_mantenimiento}
                                                    </td>
                                                    <td className="px-2.5 py-1.5 text-slate-500">
                                                        {mant.tecnico?.name ?? 'Técnico'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <a
                                    href={`/computadoras/${viewing.id}/hoja-vida`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 transition hover:bg-sky-100"
                                >
                                    <FileText className="h-3.5 w-3.5" />
                                    Hoja de Vida
                                </a>
                                <a
                                    href={`/computadoras/${viewing.id}/hoja-vida?print=1`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                                >
                                    <FileDown className="h-3.5 w-3.5" />
                                    PDF
                                </a>
                            </div>
                            <button
                                type="button"
                                onClick={() => setViewing(null)}
                                className="cursor-pointer rounded-lg bg-slate-700 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* ========================================================================
                MODAL 2: Crear / Editar Computadora (partials/modal-create & modal-edit)
               ======================================================================== */}
            <Modal
                open={canManage && (creating || editing !== null)}
                title={
                    editing
                        ? `Editar: ${editing.nombre_dispositivo} (S/N: ${editing.numero_serie || 'N/A'})`
                        : 'Nuevo Equipo · Registrar Computadora'
                }
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="4xl"
            >
                <Form
                    key={editing ? `edit-${editing.id}` : 'create-new'}
                    action={editing ? `/computadoras/${editing.id}` : '/computadoras'}
                    method={editing ? 'put' : 'post'}
                    onSuccess={() => {
                        setCreating(false);
                        setEditing(null);
                        reapplyFiltersIfNeeded();
                    }}
                    className="space-y-3"
                >
                    {({ errors, processing }) => (
                        <>
                            {/* Sección 1: Identificación y Asignación */}
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase">
                                    <Tag className="h-3.5 w-3.5" />
                                    1. Identificación y Asignación
                                </div>
                                <div className="grid gap-2.5 sm:grid-cols-3">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Nombre Dispositivo <span className="text-rose-600">*</span>
                                        </label>
                                        <input
                                            name="nombre_dispositivo"
                                            defaultValue={editing?.nombre_dispositivo ?? ''}
                                            placeholder="PC-CONTABILIDAD-01"
                                            required
                                            maxLength={100}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                        {errors.nombre_dispositivo && (
                                            <p className="mt-1 text-xs text-rose-600">{errors.nombre_dispositivo}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Número de Serie
                                        </label>
                                        <input
                                            name="numero_serie"
                                            defaultValue={editing?.numero_serie ?? ''}
                                            placeholder="SN-XXXXX"
                                            maxLength={100}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                        {errors.numero_serie && (
                                            <p className="mt-1 text-xs text-rose-600">{errors.numero_serie}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Tipo de Equipo <span className="text-rose-600">*</span>
                                        </label>
                                        <FormSelect
                                            name="tipoequipo_id"
                                            defaultValue={editing?.tipoequipo_id ?? ''}
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        >
                                            <option value="">Seleccione Tipo</option>
                                            {tipos.map((t) => (
                                                <option key={t.id} value={t.id}>
                                                    {t.nombre_tipo}
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Oficina <span className="text-rose-600">*</span>
                                        </label>
                                        <FormSelect
                                            name="oficina_id"
                                            defaultValue={editing?.oficina_id ?? ''}
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        >
                                            <option value="">Seleccione Oficina</option>
                                            {oficinas.map((o) => (
                                                <option key={o.id} value={o.id}>
                                                    {o.nombre_oficina} ({o.agencia?.nombre_agencia ?? 'N/A'})
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Responsable
                                        </label>
                                        <FormSelect
                                            name="responsable_id"
                                            defaultValue={editing?.responsable_id ?? ''}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        >
                                            <option value="">— Sin asignar —</option>
                                            {responsables.map((r) => (
                                                <option key={r.id} value={r.id}>
                                                    {r.nombre_responsable}
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Estado <span className="text-rose-600">*</span>
                                        </label>
                                        <FormSelect
                                            name="estado_equipo"
                                            defaultValue={editing?.estado_equipo ?? 'Operativo'}
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        >
                                            {estados.map((s) => (
                                                <option key={s} value={s}>
                                                    {s}
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                </div>
                            </div>

                            {/* Sección 2: Hardware, Modelo y S.O. */}
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-sky-700 uppercase">
                                    <Cpu className="h-3.5 w-3.5" />
                                    2. Hardware, Modelo y Sistema Operativo
                                </div>
                                <div className="grid gap-2.5 sm:grid-cols-3">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Modelo / Marca <span className="text-rose-600">*</span>
                                        </label>
                                        <FormSelect
                                            name="modelo_id"
                                            defaultValue={editing?.modelo_id ?? ''}
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        >
                                            <option value="">Seleccione Modelo</option>
                                            {modelos.map((m) => (
                                                <option key={m.id} value={m.id}>
                                                    {m.marca?.nombre_marca ?? 'N/A'} - {m.nombre_modelo}
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Hardware Base <span className="text-rose-600">*</span>
                                        </label>
                                        <FormSelect
                                            name="hardware_id"
                                            defaultValue={editing?.hardware_id ?? ''}
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        >
                                            <option value="">Seleccione Hardware</option>
                                            {hardwares.map((h) => (
                                                <option key={h.id} value={h.id}>
                                                    {h.procesador ?? 'CPU'} | {h.ram_gb}GB RAM | {h.almacenamiento_gb}GB{' '}
                                                    {h.tipo_almacenamiento}
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Sistema Operativo <span className="text-rose-600">*</span>
                                        </label>
                                        <FormSelect
                                            name="sistemaoperativo_id"
                                            defaultValue={editing?.sistemaoperativo_id ?? ''}
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        >
                                            <option value="">Seleccione S.O.</option>
                                            {sistemas.map((so) => (
                                                <option key={so.id} value={so.id}>
                                                    {so.nombre_so} {so.edicion} ({so.version})
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Antivirus
                                        </label>
                                        <input
                                            name="antivirus"
                                            defaultValue={editing ? (editing.antivirus ?? '') : 'ACTIVO'}
                                            placeholder="ESET / Defender"
                                            maxLength={100}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Fecha Adquisición
                                        </label>
                                        <input
                                            type="date"
                                            name="fecha_adquisicion"
                                            defaultValue={editing?.fecha_adquisicion ?? ''}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Depreciación Anual (%)
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            name="depreciacion_anual"
                                            defaultValue={editing ? (editing.depreciacion_anual ?? '') : '20'}
                                            placeholder="20.00"
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Sección 3: Red y Conectividad */}
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-purple-700 uppercase">
                                    <Network className="h-3.5 w-3.5" />
                                    3. Red y Conectividad
                                </div>
                                <div className="grid gap-2.5 sm:grid-cols-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Dirección IP
                                        </label>
                                        <input
                                            name="direccion_ip"
                                            defaultValue={editing?.direccion_ip ?? ''}
                                            placeholder="192.168.1.X"
                                            maxLength={45}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Dirección MAC
                                        </label>
                                        <input
                                            name="direccion_mac"
                                            defaultValue={editing?.direccion_mac ?? ''}
                                            placeholder="AA:BB:CC:DD:EE:FF"
                                            maxLength={17}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            VPN Cusco
                                        </label>
                                        <FormSelect
                                            name="vpn_cusco"
                                            defaultValue={editing?.vpn_cusco ?? 'No'}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        >
                                            {opciones_vpn.map((v) => (
                                                <option key={v} value={v}>
                                                    {v}
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            VPN Abancay
                                        </label>
                                        <FormSelect
                                            name="vpn_abancay"
                                            defaultValue={editing?.vpn_abancay ?? 'No'}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        >
                                            {opciones_vpn.map((v) => (
                                                <option key={v} value={v}>
                                                    {v}
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                </div>
                            </div>

                            {/* Sección 4: Software, Licencias y Observaciones */}
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-700 uppercase">
                                    <FileText className="h-3.5 w-3.5" />
                                    4. Software, Licencias y Observaciones
                                </div>
                                <div className="grid gap-2.5 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Licencias
                                        </label>
                                        <input
                                            name="licencias"
                                            defaultValue={
                                                editing ? (editing.licencias ?? '') : DEFAULT_CREATE_LICENCIAS
                                            }
                                            placeholder="Office 2021, Windows Pro..."
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Copias de Seguridad (Backups)
                                        </label>
                                        <input
                                            name="copias_seguridad"
                                            defaultValue={
                                                editing ? (editing.copias_seguridad ?? '') : DEFAULT_CREATE_BACKUPS
                                            }
                                            placeholder="Frecuencia / destino de respaldos..."
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Programas Instalados
                                        </label>
                                        <textarea
                                            name="programas_instalados"
                                            rows={2}
                                            defaultValue={
                                                editing
                                                    ? (editing.programas_instalados ?? '')
                                                    : DEFAULT_CREATE_PROGRAMAS
                                            }
                                            placeholder="Lista de programas instalados..."
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Observaciones
                                        </label>
                                        <textarea
                                            name="observacion"
                                            rows={2}
                                            defaultValue={editing?.observacion ?? ''}
                                            placeholder="Notas técnicas u observaciones adicionales..."
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                                <span className="text-[11px] text-slate-500">
                                    Campos con <strong className="text-rose-600">*</strong> obligatorios
                                </span>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCreating(false);
                                            setEditing(null);
                                        }}
                                        className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="cursor-pointer rounded-lg bg-amber-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
                                    >
                                        {processing ? 'Guardando...' : editing ? 'Guardar Cambios' : 'Guardar Equipo'}
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>

            {/* ========================================================================
                MODAL 3: Registrar Mantenimiento (mantenimientos/partials/modal-create)
               ======================================================================== */}
            <Modal
                open={canMantenimiento && registeringMant !== null}
                title={
                    registeringMant
                        ? `Registrar Mantenimiento · ${registeringMant.nombre_dispositivo}`
                        : 'Registrar Mantenimiento'
                }
                onClose={() => setRegisteringMant(null)}
                maxWidth="2xl"
            >
                {registeringMant && (
                    <Form
                        key={`mant-${registeringMant.id}`}
                        action="/mantenimientos"
                        method="post"
                        onSuccess={() => {
                            setRegisteringMant(null);
                        }}
                        className="space-y-3.5 text-xs"
                    >
                        {({ errors, processing }) => (
                            <>
                                <input type="hidden" name="mantenible_type" value="equipo" />
                                <input type="hidden" name="mantenible_id" value={registeringMant.id} />

                                <div className="flex flex-wrap gap-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
                                    <div>
                                        <span className="text-slate-500">Equipo:</span>{' '}
                                        <strong className="text-slate-900">
                                            {registeringMant.modelo?.marca?.nombre_marca}{' '}
                                            {registeringMant.modelo?.nombre_modelo}
                                        </strong>
                                    </div>
                                    <div>
                                        <span className="text-slate-500">S/N:</span>{' '}
                                        <strong className="font-mono text-slate-900">
                                            {registeringMant.numero_serie ?? '—'}
                                        </strong>
                                    </div>
                                    <div>
                                        <span className="text-slate-500">Oficina:</span>{' '}
                                        <strong className="text-slate-900">
                                            {registeringMant.oficina?.nombre_oficina ?? '—'}
                                        </strong>
                                    </div>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-3">
                                    <div>
                                        <label className="mb-1 block font-semibold text-slate-700">
                                            Tipo Mantenimiento <span className="text-rose-600">*</span>
                                        </label>
                                        <FormSelect
                                            name="tipo_mantenimiento"
                                            defaultValue="Preventivo"
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                        >
                                            {tipos_mantenimiento.map((t) => (
                                                <option key={t} value={t}>
                                                    {t}
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                    <div>
                                        <label className="mb-1 block font-semibold text-slate-700">
                                            Fecha <span className="text-rose-600">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            name="fecha_mantenimiento"
                                            defaultValue={defaultToday}
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                        />
                                        {errors.fecha_mantenimiento && (
                                            <p className="mt-1 text-rose-600">{errors.fecha_mantenimiento}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="mb-1 block font-semibold text-slate-700">Técnico</label>
                                        <FormSelect
                                            name="tecnico_id"
                                            defaultValue={currentUser?.id ?? ''}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                        >
                                            <option value="">Usuario actual</option>
                                            {tecnicos.map((tec) => (
                                                <option key={tec.id} value={tec.id}>
                                                    {tec.name}
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1 block font-semibold text-slate-700">
                                        Descripción del Mantenimiento <span className="text-rose-600">*</span>
                                    </label>
                                    <textarea
                                        name="descripcion_mantenimiento"
                                        rows={2}
                                        required
                                        placeholder="Detalle del servicio realizado (puede separar actividades por línea para la Hoja de Vida)..."
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                    {errors.descripcion_mantenimiento && (
                                        <p className="mt-1 text-rose-600">{errors.descripcion_mantenimiento}</p>
                                    )}
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block font-semibold text-slate-700">
                                            Fallas Detectadas
                                        </label>
                                        <textarea
                                            name="fallas_detectadas"
                                            rows={2}
                                            placeholder="Ninguna / detalle de fallas..."
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block font-semibold text-slate-700">
                                            Soluciones Aplicadas
                                        </label>
                                        <textarea
                                            name="soluciones_aplicadas"
                                            rows={2}
                                            placeholder="Limpieza, cambio de pieza, ajuste..."
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1 block font-semibold text-slate-700">Observaciones</label>
                                    <textarea
                                        name="observaciones"
                                        rows={2}
                                        placeholder="Observaciones adicionales..."
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>

                                <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                                    <button
                                        type="button"
                                        onClick={() => setRegisteringMant(null)}
                                        className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-50"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="cursor-pointer rounded-lg bg-emerald-600 px-5 py-2 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                                    >
                                        {processing ? 'Guardando...' : 'Guardar Mantenimiento'}
                                    </button>
                                </div>
                            </>
                        )}
                    </Form>
                )}
            </Modal>

            {/* ========================================================================
                MODAL 4: Historial de Mantenimientos (mantenimientos/partials/modal-historial)
               ======================================================================== */}
            <Modal
                open={viewingHistorial !== null}
                title={
                    viewingHistorial
                        ? `Historial de Mantenimientos (${historialMants.length}) · ${viewingHistorial.nombre_dispositivo}`
                        : 'Historial de Mantenimientos'
                }
                onClose={() => setViewingHistorial(null)}
                maxWidth="2xl"
            >
                {viewingHistorial && (
                    <div className="space-y-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
                            <div>
                                <span className="font-semibold text-slate-900">
                                    {viewingHistorial.modelo?.marca?.nombre_marca}{' '}
                                    {viewingHistorial.modelo?.nombre_modelo}
                                </span>{' '}
                                · S/N:{' '}
                                <span className="font-mono font-bold text-slate-700">
                                    {viewingHistorial.numero_serie ?? '—'}
                                </span>
                            </div>
                            <span className="text-slate-500">
                                {viewingHistorial.oficina?.nombre_oficina ?? 'Sin oficina'}
                            </span>
                        </div>

                        {historialMants.length === 0 ? (
                            <div className="py-8 text-center text-slate-400">
                                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                    <Wrench className="h-5 w-5" />
                                </div>
                                <div className="font-semibold text-slate-700">Sin mantenimientos registrados</div>
                                <p className="mt-0.5 text-[11px]">
                                    Este equipo aún no tiene historial de intervenciones.
                                </p>
                            </div>
                        ) : (
                            <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
                                {historialMants.map((m) => {
                                    const esPreventivo = m.tipo_mantenimiento === 'Preventivo';
                                    return (
                                        <div
                                            key={m.id}
                                            className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs"
                                        >
                                            <div className="mb-1.5 flex items-center justify-between border-b border-slate-100 pb-1.5">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                                            esPreventivo
                                                                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                                                                : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
                                                        }`}
                                                    >
                                                        {m.tipo_mantenimiento}
                                                    </span>
                                                    <span className="font-semibold text-slate-800">
                                                        {formatDateDMY(m.fecha_mantenimiento)}
                                                    </span>
                                                </div>
                                                <span className="text-[11px] text-slate-500">
                                                    {m.tecnico?.name ?? 'Sistema'}
                                                </span>
                                            </div>

                                            <div className="whitespace-pre-wrap text-slate-800">
                                                <strong>Descripción:</strong> {m.descripcion_mantenimiento}
                                            </div>

                                            {(m.fallas_detectadas || m.soluciones_aplicadas) && (
                                                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                                    {m.fallas_detectadas && (
                                                        <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-2 text-[11px] text-rose-900">
                                                            <strong>Fallas:</strong> {m.fallas_detectadas}
                                                        </div>
                                                    )}
                                                    {m.soluciones_aplicadas && (
                                                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-2 text-[11px] text-emerald-900">
                                                            <strong>Soluciones:</strong> {m.soluciones_aplicadas}
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {m.observaciones && (
                                                <div className="mt-1.5 text-[11px] text-slate-500">
                                                    <strong>Obs.:</strong> {m.observaciones}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                            <button
                                type="button"
                                onClick={() => setViewingHistorial(null)}
                                className="cursor-pointer rounded-lg border border-slate-300 px-4 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                Cerrar
                            </button>
                            <div className="flex items-center gap-2">
                                <a
                                    href={`/computadoras/${viewingHistorial.id}/hoja-vida`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 font-semibold text-amber-800 transition hover:bg-amber-100"
                                >
                                    <FileText className="h-3.5 w-3.5" />
                                    Hoja de Vida
                                </a>
                                {canMantenimiento && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const target = viewingHistorial;
                                            setViewingHistorial(null);
                                            setRegisteringMant(target);
                                        }}
                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 font-semibold text-white transition hover:bg-emerald-700"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        Nuevo Mantenimiento
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </AdminLayout>
    );
}
