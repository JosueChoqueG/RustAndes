import { Form, Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    Building2,
    Calendar,
    Camera,
    Droplets,
    Eye,
    FileDown,
    FilePlus2,
    FileText,
    Gauge,
    History,
    Info,
    Loader2,
    MapPin,
    Network,
    Pencil,
    Plug,
    Plus,
    Printer,
    RotateCcw,
    Search,
    Tag,
    Trash2,
    User,
    Wifi,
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
    Impresora,
    Mantenimiento,
    Marca,
    Modelo,
    Oficina,
    Paginator,
    Responsable,
    SharedProps,
} from '../../types';

interface SugerenciaImpresora {
    id: number;
    serie: string;
    value: string;
    nombre: string;
    marca_modelo: string;
    ip: string | null;
    responsable: string;
    oficina: string;
    estado: string | null;
}

interface Props {
    impresoras: Paginator<Impresora>;
    mantenimientos_map?: Record<string, Mantenimiento[]>;
    filters: {
        search?: string | null;
        oficina_id?: number | null;
        agencia_id?: number | null;
        estado_impresora?: string | null;
    };
    agencias: Agencia[];
    oficinas: Oficina[];
    responsables: Responsable[];
    marcas: Marca[];
    modelos: Modelo[];
    tecnicos?: AuthUser[];
    hoy?: string;
    tipos_mantenimiento?: string[];
    tipos_informe?: string[];
    estados_informe?: string[];
    estados: string[];
    tipos_conexion: string[];
}

const TIPOS_IMPRESORA_DEFAULT = ['Multifuncional', 'Láser', 'Inyección', 'Escaner', 'Térmica POS'];

function getConnectionIcon(tipo?: string | null) {
    const upper = (tipo ?? '').toUpperCase();
    if (upper.includes('WIFI') || upper.includes('WI-FI')) {
        return { Icon: Wifi, colorClass: 'text-emerald-600' };
    }
    if (upper === 'ETHERNET') {
        return { Icon: Network, colorClass: 'text-sky-600' };
    }
    return { Icon: Plug, colorClass: 'text-indigo-600' };
}

function buildInformeDefaults(imp: Impresora) {
    const marca = imp.marca?.nombre_marca ?? '';
    const modelo = imp.modelo?.nombre_modelo ?? '';
    const marcaModelo = `${marca} ${modelo}`.trim() || 'Impresora';
    const contadorTexto = imp.cantidad_impresion ? imp.cantidad_impresion.toLocaleString('es-PE') : 'N/A';
    const capacidadTexto = imp.capacidad_impresion ? imp.capacidad_impresion.toLocaleString('es-PE') : null;

    const incidencia =
        `Es grato dirigirme a usted para saludarlo cordialmente e informarle sobre la impresora ${imp.tipo_impresora} ${marcaModelo}, con número de serie ${imp.serie_impresora}.` +
        (imp.oficina?.nombre_oficina ? ` Dicho equipo fue asignado a la ${imp.oficina.nombre_oficina}.` : '') +
        ' El equipo presenta inconvenientes al realizar impresiones y/o copias.' +
        (imp.modelo_consumible ? ` Consumible: ${imp.modelo_consumible}.` : '');

    const consumiblePaso = imp.modelo_consumible
        ? `Verificar consumible ${imp.modelo_consumible} (resultado)`
        : 'Verificar nivel de consumible (tóner/tinta) (resultado)';

    const procedimientos = [
        consumiblePaso,
        'Prueba: Primera impresión (resultado)',
        'Prueba: Impresión múltiple (resultado)',
        'Prueba: Copia (resultado)',
        `Impresión de página de estado (total copias/impresiones: ${contadorTexto}) [Página de estado]`,
    ];

    let observaciones = 'Se realizaron pruebas de impresión, copias y se reinició el equipo.';
    if (capacidadTexto && imp.cantidad_impresion) {
        observaciones += `\nEl equipo ${marcaModelo} (serie: ${imp.serie_impresora}) registra actualmente ${contadorTexto} copias/impresiones de una capacidad estimada de ${capacidadTexto}. [Foto] [Página de Estado].`;
    } else if (imp.cantidad_impresion) {
        observaciones += `\nEl equipo registra actualmente ${contadorTexto} copias/impresiones. [Foto] [Página de Estado].`;
    }

    let recomendaciones = imp.cantidad_impresion
        ? `Actualmente, el contador registra un total de ${contadorTexto} copias e impresiones. `
        : '';
    recomendaciones +=
        'Se recomienda realizar el mantenimiento correspondiente o remitirlo al proveedor si el equipo se encuentra dentro del periodo de garantía.';

    const estUpper = (imp.estado_impresora ?? '').toUpperCase();
    const estadoDefault =
        estUpper === 'OPERATIVO'
            ? 'OPTIMO'
            : estUpper.includes('OBSERV')
              ? 'REGULAR'
              : estUpper === 'FUERA DE SERVICIO' || estUpper === 'BAJA'
                ? 'DEFICIENTE'
                : 'REGULAR';

    return { incidencia, procedimientos, observaciones, recomendaciones, estadoDefault };
}

export default function Impresoras({
    impresoras,
    mantenimientos_map = {},
    filters,
    agencias,
    oficinas,
    responsables,
    marcas,
    modelos,
    tecnicos = [],
    hoy,
    tipos_mantenimiento = ['Preventivo', 'Correctivo'],
    tipos_informe = ['Atasco de Papel', 'Mantenimiento', 'Falla', 'Revisión', 'Otro'],
    estados_informe = ['OPTIMO', 'BUENO', 'REGULAR', 'DEFICIENTE'],
    estados,
    tipos_conexion,
}: Props) {
    const { props: sharedProps } = usePage<SharedProps>();
    const currentUser = sharedProps.auth?.user;
    const { can } = usePermissions();
    const canManage = can('impresoras.manage');
    const canMantenimiento = can('mantenimientos.manage');
    const canInformes = can('informes.manage');

    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Impresora | null>(null);
    const [viewing, setViewing] = useState<Impresora | null>(null);
    const [registeringMant, setRegisteringMant] = useState<Impresora | null>(null);
    const [viewingHistorial, setViewingHistorial] = useState<Impresora | null>(null);
    const [creatingInforme, setCreatingInforme] = useState<Impresora | null>(null);
    const [informePasos, setInformePasos] = useState<string[]>([]);

    const [search, setSearch] = useState(filters.search ?? '');
    const [agenciaId, setAgenciaId] = useState(filters.agencia_id?.toString() ?? '');
    const [oficinaId, setOficinaId] = useState(filters.oficina_id?.toString() ?? '');
    const [estado, setEstado] = useState(filters.estado_impresora ?? '');

    const [suggestions, setSuggestions] = useState<SugerenciaImpresora[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedSuggestionIdx, setSelectedSuggestionIdx] = useState(-1);
    const searchWrapRef = useRef<HTMLDivElement | null>(null);
    const suggestTimerRef = useRef<number | null>(null);

    const { apply, applyDebounced, reset, loading } = useReactiveFilters('/impresoras');

    const defaultToday = hoy ?? new Date().toISOString().slice(0, 10);

    const getMantenimientos = (impId: number): Mantenimiento[] => mantenimientos_map[String(impId)] ?? [];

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
            if (est) qs.set('estado_impresora', est);

            fetch(`/impresoras/sugerencias?${qs.toString()}`, {
                headers: { Accept: 'application/json' },
            })
                .then((res) => (res.ok ? (res.json() as Promise<SugerenciaImpresora[]>) : Promise.resolve([])))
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
            estado_impresora: estado,
        });
    };

    const openNuevoInforme = (imp: Impresora) => {
        const defs = buildInformeDefaults(imp);
        setInformePasos(defs.procedimientos);
        setCreatingInforme(imp);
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

    const hasFilters = Boolean(search || agenciaId || oficinaId || estado);

    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (agenciaId) qs.set('agencia_id', agenciaId);
    if (oficinaId) qs.set('oficina_id', oficinaId);
    if (estado) qs.set('estado_impresora', estado);

    const reapplyFiltersIfNeeded = () => {
        if (hasFilters) {
            apply({
                search,
                agencia_id: agenciaId,
                oficina_id: oficinaId,
                estado_impresora: estado,
            });
        }
    };

    const handleReset = () => {
        setSearch('');
        setAgenciaId('');
        setOficinaId('');
        setEstado('');
        setSuggestions([]);
        setShowSuggestions(false);
        reset();
    };

    const viewingMants = viewing ? getMantenimientos(viewing.id) : [];
    const historialMants = viewingHistorial ? getMantenimientos(viewingHistorial.id) : [];
    const informeDefaults = creatingInforme ? buildInformeDefaults(creatingInforme) : null;

    const editingTiposList = useMemo(() => {
        if (editing?.tipo_impresora && !TIPOS_IMPRESORA_DEFAULT.includes(editing.tipo_impresora)) {
            return [editing.tipo_impresora, ...TIPOS_IMPRESORA_DEFAULT];
        }
        return TIPOS_IMPRESORA_DEFAULT;
    }, [editing]);

    return (
        <AdminLayout title="Inventario de Impresoras y Térmicas POS">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                {canManage && (
                    <div className="mb-4 flex flex-wrap items-center justify-end gap-2.5">
                        <a
                            href={`/impresoras-export/excel?${qs.toString()}`}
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
                            Nueva Impresora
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
                                    estado_impresora: estado,
                                });
                                fetchSuggestions(val, agenciaId, oficinaId, estado);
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
                            placeholder="Por serie, marca, modelo, host, IP, responsable..."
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
                                        estado_impresora: estado,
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
                                                    <Printer className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                                                    <span>{highlightMatch(item.nombre, search)}</span>
                                                    <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-700">
                                                        {highlightMatch(item.serie, search)}
                                                    </span>
                                                </div>
                                                <div className="mt-0.5 truncate text-[11px] text-slate-500">
                                                    {item.ip ? `${item.ip} • ` : ''}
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
                                estado_impresora: estado,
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
                                estado_impresora: estado,
                            });
                        }}
                        options={oficinaOptions}
                        allLabel="Todas las oficinas"
                        searchPlaceholder="Buscar oficina..."
                        ariaLabel="Filtrar por oficina"
                        className="w-full sm:w-52"
                    />
                    <SearchableSelect
                        value={estado}
                        onChange={(val) => {
                            setEstado(val);
                            apply({
                                search,
                                agencia_id: agenciaId,
                                oficina_id: oficinaId,
                                estado_impresora: val,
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

                {/* Tabla compacta replicando impresoras/partials/table.blade.php */}
                <div className="overflow-x-auto rounded-xl border border-slate-200/90">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                            <tr>
                                <th className="px-3.5 py-2.5">Impresora / Serie</th>
                                <th className="px-3 py-2.5">Modelo &amp; Consumible</th>
                                <th className="px-3 py-2.5">Conexión &amp; Red</th>
                                <th className="px-3 py-2.5">Custodia &amp; Ubicación</th>
                                <th className="px-3 py-2.5 text-center">Estado</th>
                                <th className="px-3.5 py-2.5 text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {impresoras.data.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                                        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                            <Printer className="h-6 w-6" />
                                        </div>
                                        <div className="font-semibold text-slate-700">
                                            No hay impresoras registradas
                                        </div>
                                        <p className="mt-0.5 text-[11px] text-slate-400">
                                            No se encontraron registros que coincidan con la búsqueda.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {impresoras.data.map((imp) => {
                                const { Icon: ConnIcon, colorClass: connColor } = getConnectionIcon(imp.tipo_conexion);
                                const impMants = getMantenimientos(imp.id);
                                const ultimoMant = impMants[0];

                                return (
                                    <tr key={imp.id} className="transition hover:bg-slate-50/90">
                                        {/* 1. Impresora / Serie */}
                                        <td className="px-3.5 py-2.5">
                                            <div className="flex items-center gap-2.5">
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700 ring-1 ring-sky-200/80">
                                                    <Printer className="h-4 w-4" />
                                                </span>
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="font-bold text-slate-900">
                                                            {imp.marca?.nombre_marca ?? 'Impresora'}
                                                        </span>
                                                        <span
                                                            title="Número de Serie"
                                                            className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-600"
                                                        >
                                                            {imp.serie_impresora}
                                                        </span>
                                                    </div>
                                                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                                                        <span className="rounded border border-sky-200 bg-sky-50 px-1.5 py-0.2 text-[10px] font-semibold text-sky-800">
                                                            {imp.tipo_impresora || 'Estándar'}
                                                        </span>
                                                        {imp.nombre_host && (
                                                            <span
                                                                title="Nombre de Host"
                                                                className="font-mono text-[10px] text-slate-500"
                                                            >
                                                                {imp.nombre_host}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* 2. Modelo & Consumible */}
                                        <td className="px-3 py-2.5">
                                            <div className="flex max-w-52 items-center gap-1 truncate font-medium text-slate-800">
                                                <Tag className="h-3 w-3 shrink-0 text-slate-400" />
                                                <span className="truncate">
                                                    {imp.modelo?.nombre_modelo ?? 'Modelo N/A'}
                                                </span>
                                            </div>
                                            <div className="mt-1 flex flex-wrap items-center gap-1">
                                                {imp.modelo_consumible && (
                                                    <span
                                                        title="Modelo de Consumible / Tóner"
                                                        className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700"
                                                    >
                                                        <Droplets className="h-2.5 w-2.5 text-sky-600" />
                                                        {imp.modelo_consumible}
                                                    </span>
                                                )}
                                                {imp.velocidad_impresion && (
                                                    <span
                                                        title="Velocidad"
                                                        className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-600"
                                                    >
                                                        <Gauge className="h-2.5 w-2.5 text-slate-400" />
                                                        {imp.velocidad_impresion}
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        {/* 3. Conexión & Red */}
                                        <td className="px-3 py-2.5">
                                            <div className="mb-0.5 flex items-center gap-1.5 font-medium text-slate-800">
                                                <ConnIcon className={`h-3.5 w-3.5 shrink-0 ${connColor}`} />
                                                <span>{imp.tipo_conexion ?? 'N/A'}</span>
                                            </div>
                                            {imp.direccion_ip ? (
                                                <span
                                                    title="Dirección IP"
                                                    className="inline-flex items-center gap-1 rounded border border-sky-200/80 bg-sky-50/70 px-1.5 py-0.2 font-mono text-[10px] font-medium text-sky-800"
                                                >
                                                    <Network className="h-2.5 w-2.5" />
                                                    {imp.direccion_ip}
                                                </span>
                                            ) : (
                                                <span className="text-[11px] text-slate-400">Sin IP asignada</span>
                                            )}
                                        </td>

                                        {/* 4. Custodia & Ubicación */}
                                        <td className="px-3 py-2.5">
                                            <div className="flex max-w-52 items-center gap-1.5 truncate">
                                                <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                                <span
                                                    className="truncate font-semibold text-slate-800"
                                                    title={imp.responsable?.nombre_responsable ?? 'Sin asignar'}
                                                >
                                                    {imp.responsable?.nombre_responsable ?? 'Sin asignar'}
                                                </span>
                                            </div>
                                            <div className="mt-0.5 flex max-w-52 items-center gap-1 truncate text-[11px] text-slate-500">
                                                <MapPin className="h-3 w-3 shrink-0 text-rose-500" />
                                                <span
                                                    className="truncate"
                                                    title={`${imp.oficina?.agencia?.nombre_agencia ?? ''} / ${imp.oficina?.nombre_oficina ?? 'Sin oficina'}`}
                                                >
                                                    {imp.oficina?.agencia?.nombre_agencia && (
                                                        <strong className="font-semibold text-slate-600">
                                                            {imp.oficina.agencia.nombre_agencia} /{' '}
                                                        </strong>
                                                    )}
                                                    {imp.oficina?.nombre_oficina ?? 'Sin oficina'}
                                                </span>
                                            </div>
                                        </td>

                                        {/* 5. Estado & Fecha Mant./Compra */}
                                        <td className="px-3 py-2.5 text-center whitespace-nowrap">
                                            <StatusBadge status={imp.estado_impresora} />
                                            {ultimoMant?.fecha_mantenimiento ? (
                                                <div
                                                    title="Último Mantenimiento"
                                                    className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-slate-500"
                                                >
                                                    <Wrench className="h-2.5 w-2.5 text-slate-400" />
                                                    {formatDateDMY(ultimoMant.fecha_mantenimiento)}
                                                </div>
                                            ) : imp.fecha_adquisicion ? (
                                                <div
                                                    title="Fecha de Adquisición"
                                                    className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-slate-500"
                                                >
                                                    <Calendar className="h-2.5 w-2.5 text-slate-400" />
                                                    {formatDateDMY(imp.fecha_adquisicion)}
                                                </div>
                                            ) : null}
                                        </td>

                                        {/* 6. Acciones Compactas (tal cual Andespc) */}
                                        <td className="px-3.5 py-2.5 text-center whitespace-nowrap">
                                            <div className="inline-flex items-center divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs">
                                                <button
                                                    type="button"
                                                    onClick={() => setViewing(imp)}
                                                    title="Ver detalles"
                                                    aria-label="Ver detalles"
                                                    className="cursor-pointer p-1.5 text-sky-600 transition hover:bg-sky-50"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                </button>
                                                {canManage && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditing(imp)}
                                                        title="Editar Impresora"
                                                        aria-label="Editar Impresora"
                                                        className="cursor-pointer p-1.5 text-amber-600 transition hover:bg-amber-50"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </button>
                                                )}
                                                {canMantenimiento && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setRegisteringMant(imp)}
                                                        title="Registrar Mantenimiento"
                                                        aria-label="Registrar Mantenimiento"
                                                        className="cursor-pointer p-1.5 text-indigo-600 transition hover:bg-indigo-50"
                                                    >
                                                        <Wrench className="h-3.5 w-3.5" />
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => setViewingHistorial(imp)}
                                                    title={`Historial de Mantenimientos (${impMants.length})`}
                                                    aria-label="Historial de Mantenimientos"
                                                    className="cursor-pointer p-1.5 text-slate-600 transition hover:bg-slate-100"
                                                >
                                                    <History className="h-3.5 w-3.5" />
                                                </button>
                                                {canInformes && (
                                                    <button
                                                        type="button"
                                                        onClick={() => openNuevoInforme(imp)}
                                                        title="Nuevo Informe Técnico"
                                                        aria-label="Nuevo Informe Técnico"
                                                        className="cursor-pointer p-1.5 text-emerald-600 transition hover:bg-emerald-50"
                                                    >
                                                        <FilePlus2 className="h-3.5 w-3.5" />
                                                    </button>
                                                )}
                                                <a
                                                    href={`/impresoras/${imp.id}/hoja-vida`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    title="Ver Hoja de Vida (Formato Oficial A4)"
                                                    aria-label="Ver Hoja de Vida"
                                                    className="p-1.5 text-amber-700 transition hover:bg-amber-50"
                                                >
                                                    <FileText className="h-3.5 w-3.5" />
                                                </a>
                                                <a
                                                    href={`/impresoras/${imp.id}/hoja-vida?print=1`}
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
                                                                confirm(`¿Eliminar impresora "${imp.serie_impresora}"?`)
                                                            ) {
                                                                router.delete(`/impresoras/${imp.id}`, {
                                                                    preserveScroll: true,
                                                                    onSuccess: reapplyFiltersIfNeeded,
                                                                });
                                                            }
                                                        }}
                                                        title="Eliminar Impresora"
                                                        aria-label="Eliminar Impresora"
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

                <Pagination
                    links={impresoras.links}
                    total={impresoras.total}
                    from={impresoras.from}
                    to={impresoras.to}
                />
            </div>

            {/* ========================================================================
                MODAL 1: Ver Detalles de Impresora (impresoras/partials/modal-show)
               ======================================================================== */}
            <Modal
                open={viewing !== null}
                title={
                    viewing
                        ? `${viewing.marca?.nombre_marca ?? 'Impresora'} ${viewing.modelo?.nombre_modelo ?? ''} · S/N: ${viewing.serie_impresora} • ${viewing.oficina?.nombre_oficina ?? 'Sin oficina'}`
                        : 'Detalle de Impresora'
                }
                onClose={() => setViewing(null)}
                maxWidth="4xl"
            >
                {viewing && (
                    <div className="space-y-3.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
                            <div className="font-semibold text-slate-700">
                                {viewing.tipo_impresora} ·{' '}
                                <span className="text-slate-900">
                                    {viewing.marca?.nombre_marca} {viewing.modelo?.nombre_modelo}
                                </span>
                            </div>
                            <StatusBadge status={viewing.estado_impresora} />
                        </div>

                        <div className="grid gap-3 md:grid-cols-2">
                            {/* Especificaciones Generales */}
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-sky-700 uppercase">
                                    <Info className="h-3.5 w-3.5" />
                                    Especificaciones Generales
                                </div>
                                <div className="space-y-1.5">
                                    <div className="grid grid-cols-2 gap-1.5">
                                        <div className="rounded-lg bg-slate-50 p-2">
                                            <span className="block text-[11px] text-slate-500">Tipo de Impresora</span>
                                            <span className="font-bold text-slate-900">
                                                {viewing.tipo_impresora || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="rounded-lg bg-slate-50 p-2">
                                            <span className="block text-[11px] text-slate-500">Velocidad</span>
                                            <span className="font-bold text-slate-900">
                                                {viewing.velocidad_impresion || 'No especificada'}
                                            </span>
                                        </div>
                                        <div className="rounded-lg bg-slate-50 p-2">
                                            <span className="block text-[11px] text-slate-500">Modelo Consumible</span>
                                            <span className="block truncate font-semibold text-slate-900">
                                                {viewing.modelo_consumible || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="rounded-lg bg-slate-50 p-2">
                                            <span className="block text-[11px] text-slate-500">Tipo Consumible</span>
                                            <span className="block truncate font-semibold text-slate-900">
                                                {viewing.tipo_consumible || 'N/A'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
                                        <span className="text-slate-500">Adquisición:</span>
                                        <span className="font-semibold text-slate-900">
                                            {formatDateDMY(viewing.fecha_adquisicion, 'No registrada')}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Conectividad y Red */}
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-cyan-700 uppercase">
                                    <Network className="h-3.5 w-3.5" />
                                    Conectividad y Red
                                </div>
                                <div className="space-y-1.5">
                                    <div className="grid grid-cols-2 gap-1.5">
                                        <div className="rounded-lg bg-slate-50 p-2">
                                            <span className="block text-[11px] text-slate-500">Tipo Conexión</span>
                                            <span className="mt-0.5 inline-block rounded bg-slate-700 px-2 py-0.5 text-[10px] font-bold text-white">
                                                {viewing.tipo_conexion || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="rounded-lg bg-slate-50 p-2">
                                            <span className="block text-[11px] text-slate-500">Nombre Host</span>
                                            <span className="block truncate font-semibold text-slate-900">
                                                {viewing.nombre_host || 'No configurado'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 p-2">
                                        <span className="block text-[11px] text-slate-500">Dirección IP</span>
                                        <span className="font-mono font-bold text-slate-900">
                                            {viewing.direccion_ip || 'No asignada'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
                                        <span className="text-slate-500">Mantenimientos Realizados:</span>
                                        <span className="rounded bg-sky-100 px-2 py-0.5 font-bold text-sky-800">
                                            {viewing.cantidad_mantenimientos ?? viewingMants.length}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
                                        <span className="text-slate-500">Total de Fallos:</span>
                                        <span className="rounded bg-rose-100 px-2 py-0.5 font-bold text-rose-800">
                                            {viewing.cantidad_fallos ?? 0}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Asignación y Ubicación */}
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-700 uppercase">
                                    <Building2 className="h-3.5 w-3.5" />
                                    Asignación y Ubicación
                                </div>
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
                            </div>

                            {/* Contadores de Uso */}
                            <div className="rounded-xl border border-slate-200 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase">
                                    <Activity className="h-3.5 w-3.5" />
                                    Contadores de Uso
                                </div>
                                <div className="grid grid-cols-3 gap-1.5 text-center">
                                    <div className="rounded-lg bg-slate-50 p-2">
                                        <span className="block text-[11px] text-slate-500">Pág. Impresas</span>
                                        <span className="font-bold text-slate-900">
                                            {(viewing.cantidad_impresion ?? 0).toLocaleString('es-PE')}
                                        </span>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 p-2">
                                        <span className="block text-[11px] text-slate-500">Escaneos</span>
                                        <span className="font-bold text-slate-900">
                                            {(viewing.cantidad_escaneo ?? 0).toLocaleString('es-PE')}
                                        </span>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 p-2">
                                        <span className="block text-[11px] text-slate-500">Capacidad</span>
                                        <span className="font-bold text-slate-900">
                                            {(viewing.capacidad_impresion ?? 0).toLocaleString('es-PE')}
                                        </span>
                                    </div>
                                </div>
                                {viewing.capacidad_impresion && viewing.capacidad_impresion > 0 ? (
                                    <div className="mt-2.5">
                                        {(() => {
                                            const pct = Math.min(
                                                100,
                                                Math.round(
                                                    ((viewing.cantidad_impresion ?? 0) / viewing.capacidad_impresion) *
                                                        100,
                                                ),
                                            );
                                            const barColor =
                                                pct < 50 ? 'bg-emerald-500' : pct < 80 ? 'bg-amber-500' : 'bg-rose-500';
                                            return (
                                                <div>
                                                    <div className="mb-1 flex justify-between text-[11px] text-slate-500">
                                                        <span>Uso respecto a capacidad</span>
                                                        <span className="font-bold text-slate-700">{pct}%</span>
                                                    </div>
                                                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                                                        <div
                                                            className={`h-full transition-all ${barColor}`}
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                ) : null}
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
                                    href={`/impresoras/${viewing.id}/hoja-vida`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 transition hover:bg-sky-100"
                                >
                                    <FileText className="h-3.5 w-3.5" />
                                    Hoja de Vida
                                </a>
                                <a
                                    href={`/impresoras/${viewing.id}/hoja-vida?print=1`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                                >
                                    <FileDown className="h-3.5 w-3.5" />
                                    PDF
                                </a>
                                {canInformes && (
                                    <Link
                                        href={`/impresoras/${viewing.id}/informes/historial`}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                    >
                                        <History className="h-3.5 w-3.5" />
                                        Historial de Informes
                                    </Link>
                                )}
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
                MODAL 2: Crear / Editar Impresora (impresoras/partials/modal-create & edit)
               ======================================================================== */}
            <Modal
                open={canManage && (creating || editing !== null)}
                title={
                    editing
                        ? `Editar Impresora: ${editing.marca?.nombre_marca ?? ''} ${editing.modelo?.nombre_modelo ?? ''} (S/N: ${editing.serie_impresora})`
                        : 'Nueva Impresora · Registrar Dispositivo o Ticketera POS'
                }
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="4xl"
            >
                <Form
                    key={editing ? `edit-imp-${editing.id}` : 'create-imp'}
                    action={editing ? `/impresoras/${editing.id}` : '/impresoras'}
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
                            <div className="rounded-xl border border-slate-200 border-l-4 border-l-blue-600 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-blue-700 uppercase">
                                    <Tag className="h-3.5 w-3.5" />
                                    1. Identificación y Asignación
                                </div>
                                <div className="grid gap-2.5 sm:grid-cols-3">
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
                                            Tipo de Impresora <span className="text-rose-600">*</span>
                                        </label>
                                        <FormSelect
                                            name="tipo_impresora"
                                            defaultValue={editing?.tipo_impresora ?? ''}
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        >
                                            <option value="">Seleccione</option>
                                            {editingTiposList.map((t) => (
                                                <option key={t} value={t}>
                                                    {t}
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                </div>

                                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Marca <span className="text-rose-600">*</span>
                                        </label>
                                        <FormSelect
                                            name="marca_id"
                                            defaultValue={editing?.marca_id ?? ''}
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        >
                                            <option value="">Seleccione Marca</option>
                                            {marcas.map((m) => (
                                                <option key={m.id} value={m.id}>
                                                    {m.nombre_marca}
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Modelo <span className="text-rose-600">*</span>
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
                                                    {m.nombre_modelo} ({m.marca?.nombre_marca ?? ''})
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            N° de Serie <span className="text-rose-600">*</span>
                                        </label>
                                        <input
                                            name="serie_impresora"
                                            defaultValue={editing?.serie_impresora ?? ''}
                                            placeholder="VND3K0..."
                                            required
                                            maxLength={20}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs"
                                        />
                                        {errors.serie_impresora && (
                                            <p className="mt-1 text-xs text-rose-600">{errors.serie_impresora}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Estado
                                        </label>
                                        <FormSelect
                                            name="estado_impresora"
                                            defaultValue={editing?.estado_impresora ?? 'Operativo'}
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

                            {/* Sección 2: Conectividad y Red */}
                            <div className="rounded-xl border border-slate-200 border-l-4 border-l-violet-600 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-violet-700 uppercase">
                                    <Wifi className="h-3.5 w-3.5" />
                                    2. Conectividad y Red
                                </div>
                                <div className="grid gap-2.5 sm:grid-cols-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Tipo Conexión
                                        </label>
                                        <FormSelect
                                            name="tipo_conexion"
                                            defaultValue={editing?.tipo_conexion ?? 'ETHERNET'}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        >
                                            <option value="">Seleccione</option>
                                            {tipos_conexion.map((c) => (
                                                <option key={c} value={c}>
                                                    {c}
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Nombre Host
                                        </label>
                                        <input
                                            name="nombre_host"
                                            defaultValue={editing?.nombre_host ?? ''}
                                            placeholder="PRN-OFICINA-01"
                                            maxLength={50}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Dirección IP
                                        </label>
                                        <input
                                            name="direccion_ip"
                                            defaultValue={editing?.direccion_ip ?? ''}
                                            placeholder="192.168.1.50"
                                            maxLength={45}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs"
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
                                </div>
                            </div>

                            {/* Sección 3: Especificaciones y Consumibles */}
                            <div className="rounded-xl border border-slate-200 border-l-4 border-l-teal-600 bg-white p-3">
                                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase">
                                    <Droplets className="h-3.5 w-3.5" />
                                    3. Especificaciones y Consumibles
                                </div>
                                <div className="grid gap-2.5 sm:grid-cols-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Velocidad
                                        </label>
                                        <input
                                            name="velocidad_impresion"
                                            defaultValue={editing?.velocidad_impresion ?? ''}
                                            placeholder="40 ppm"
                                            maxLength={15}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Modelo Consumible
                                        </label>
                                        <input
                                            name="modelo_consumible"
                                            defaultValue={editing?.modelo_consumible ?? ''}
                                            placeholder="TK-3182 / HP 147A"
                                            maxLength={20}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Tipo Consumible
                                        </label>
                                        <input
                                            name="tipo_consumible"
                                            defaultValue={editing ? (editing.tipo_consumible ?? 'Toner') : 'Toner'}
                                            placeholder="Tóner / Tinta / Rollo"
                                            maxLength={20}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Capacidad Impresión
                                        </label>
                                        <input
                                            type="number"
                                            min={0}
                                            name="capacidad_impresion"
                                            defaultValue={editing?.capacidad_impresion ?? ''}
                                            placeholder="15000"
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                </div>
                                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Contador Impresiones
                                        </label>
                                        <input
                                            type="number"
                                            min={0}
                                            name="cantidad_impresion"
                                            defaultValue={editing?.cantidad_impresion ?? 0}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Contador Escaneos
                                        </label>
                                        <input
                                            type="number"
                                            min={0}
                                            name="cantidad_escaneo"
                                            defaultValue={editing?.cantidad_escaneo ?? 0}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Total Fallos
                                        </label>
                                        <input
                                            type="number"
                                            min={0}
                                            name="cantidad_fallos"
                                            defaultValue={editing?.cantidad_fallos ?? 0}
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
                                        {processing
                                            ? 'Guardando...'
                                            : editing
                                              ? 'Guardar Cambios'
                                              : 'Guardar Impresora'}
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
                        ? `Registrar Mantenimiento · ${registeringMant.marca?.nombre_marca ?? ''} ${registeringMant.modelo?.nombre_modelo ?? 'Impresora'}`
                        : 'Registrar Mantenimiento'
                }
                onClose={() => setRegisteringMant(null)}
                maxWidth="2xl"
            >
                {registeringMant && (
                    <Form
                        key={`mant-imp-${registeringMant.id}`}
                        action="/mantenimientos"
                        method="post"
                        onSuccess={() => {
                            setRegisteringMant(null);
                        }}
                        className="space-y-3.5 text-xs"
                    >
                        {({ errors, processing }) => (
                            <>
                                <input type="hidden" name="mantenible_type" value="impresora" />
                                <input type="hidden" name="mantenible_id" value={registeringMant.id} />

                                <div className="flex flex-wrap gap-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
                                    <div>
                                        <span className="text-slate-500">Impresora:</span>{' '}
                                        <strong className="text-slate-900">
                                            {registeringMant.tipo_impresora} · {registeringMant.marca?.nombre_marca}{' '}
                                            {registeringMant.modelo?.nombre_modelo}
                                        </strong>
                                    </div>
                                    <div>
                                        <span className="text-slate-500">S/N:</span>{' '}
                                        <strong className="font-mono text-slate-900">
                                            {registeringMant.serie_impresora}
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
                                        placeholder="Detalle del servicio realizado..."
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
                                            placeholder="Limpieza de rodillos, cambio de tóner/fusor..."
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
                        ? `Historial de Mantenimientos (${historialMants.length}) · ${viewingHistorial.serie_impresora}`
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
                                    {viewingHistorial.marca?.nombre_marca} {viewingHistorial.modelo?.nombre_modelo}
                                </span>{' '}
                                · S/N:{' '}
                                <span className="font-mono font-bold text-slate-700">
                                    {viewingHistorial.serie_impresora}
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
                                    Esta impresora aún no tiene historial de mantenimientos.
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
                                    href={`/impresoras/${viewingHistorial.id}/hoja-vida`}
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

            {/* ========================================================================
                MODAL 5: Nuevo Informe Técnico (informe-impresora/partials/modal-create)
               ======================================================================== */}
            <Modal
                open={canInformes && creatingInforme !== null}
                title={
                    creatingInforme
                        ? `Nuevo Informe Técnico · ${creatingInforme.marca?.nombre_marca ?? ''} ${creatingInforme.modelo?.nombre_modelo ?? ''} (S/N: ${creatingInforme.serie_impresora})`
                        : 'Nuevo Informe Técnico'
                }
                onClose={() => setCreatingInforme(null)}
                maxWidth="4xl"
            >
                {creatingInforme && informeDefaults && (
                    <Form
                        key={`inf-${creatingInforme.id}`}
                        action={`/impresoras/${creatingInforme.id}/informes`}
                        method="post"
                        encType="multipart/form-data"
                        onSuccess={() => setCreatingInforme(null)}
                        className="space-y-3 text-xs"
                    >
                        {({ errors, processing }) => (
                            <>
                                {/* Franja compacta de contexto */}
                                <div className="flex flex-wrap gap-4 rounded-xl border border-teal-200 border-l-4 border-l-teal-600 bg-teal-50/60 px-3.5 py-2 text-xs">
                                    <div>
                                        <span className="text-slate-500">Oficina:</span>{' '}
                                        <strong className="text-slate-900">
                                            {creatingInforme.oficina?.nombre_oficina ?? '—'}
                                        </strong>
                                    </div>
                                    {creatingInforme.modelo_consumible && (
                                        <div>
                                            <span className="text-slate-500">Consumible:</span>{' '}
                                            <strong className="text-slate-900">
                                                {creatingInforme.modelo_consumible}
                                            </strong>
                                        </div>
                                    )}
                                    {creatingInforme.cantidad_impresion != null && (
                                        <div>
                                            <span className="text-slate-500">Contador:</span>{' '}
                                            <strong className="text-slate-900">
                                                {creatingInforme.cantidad_impresion.toLocaleString('es-PE')}
                                            </strong>
                                        </div>
                                    )}
                                    <div>
                                        <span className="text-slate-500">Técnico:</span>{' '}
                                        <strong className="text-slate-900">{currentUser?.name ?? 'Soporte TI'}</strong>
                                    </div>
                                </div>

                                {/* 1. Datos del Informe */}
                                <div className="rounded-xl border border-slate-200 bg-white p-3">
                                    <div className="mb-2 flex items-center gap-1.5 font-bold text-slate-800 uppercase">
                                        <Calendar className="h-3.5 w-3.5 text-amber-600" />
                                        1. Datos del Informe
                                    </div>
                                    <div className="grid gap-2.5 sm:grid-cols-5">
                                        <div>
                                            <label className="mb-1 block font-semibold text-slate-700">
                                                Fecha <span className="text-rose-600">*</span>
                                            </label>
                                            <input
                                                type="date"
                                                name="fecha_informe"
                                                defaultValue={defaultToday}
                                                required
                                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block font-semibold text-slate-700">
                                                Técnico <span className="text-rose-600">*</span>
                                            </label>
                                            <input
                                                name="tecnico_nombre"
                                                defaultValue={currentUser?.name ?? 'Soporte TI'}
                                                required
                                                maxLength={150}
                                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block font-semibold text-slate-700">
                                                Tipo de Informe <span className="text-rose-600">*</span>
                                            </label>
                                            <FormSelect
                                                name="tipo_informe"
                                                defaultValue="Mantenimiento"
                                                required
                                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                            >
                                                {tipos_informe.map((t) => (
                                                    <option key={t} value={t}>
                                                        {t}
                                                    </option>
                                                ))}
                                            </FormSelect>
                                        </div>
                                        <div>
                                            <label className="mb-1 block font-semibold text-slate-700">Copias</label>
                                            <input
                                                type="number"
                                                min={0}
                                                name="contador_copias"
                                                defaultValue={creatingInforme.cantidad_impresion ?? ''}
                                                placeholder="0"
                                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block font-semibold text-slate-700">
                                                Estado <span className="text-rose-600">*</span>
                                            </label>
                                            <FormSelect
                                                name="estado_equipo"
                                                defaultValue={informeDefaults.estadoDefault}
                                                required
                                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                            >
                                                {estados_informe.map((s) => (
                                                    <option key={s} value={s}>
                                                        {s}
                                                    </option>
                                                ))}
                                            </FormSelect>
                                        </div>
                                    </div>
                                    <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 font-semibold text-slate-700">
                                        <input
                                            type="checkbox"
                                            name="en_garantia"
                                            className="rounded border-slate-300"
                                        />
                                        Equipo actualmente en garantía
                                    </label>
                                </div>

                                {/* 2. Incidencias */}
                                <div className="rounded-xl border border-slate-200 bg-white p-3">
                                    <div className="mb-1.5 flex items-center gap-1.5 font-bold text-rose-700 uppercase">
                                        <AlertTriangle className="h-3.5 w-3.5" />
                                        2. Incidencias <span className="text-rose-600">*</span>
                                    </div>
                                    <textarea
                                        name="incidencias"
                                        rows={2}
                                        defaultValue={informeDefaults.incidencia}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                    />
                                    {errors.incidencias && <p className="mt-1 text-rose-600">{errors.incidencias}</p>}
                                </div>

                                {/* 3. Procedimientos Realizados */}
                                <div className="rounded-xl border border-slate-200 bg-white p-3">
                                    <div className="mb-2 flex items-center justify-between">
                                        <span className="font-bold text-emerald-700 uppercase">
                                            3. Procedimientos Realizados
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setInformePasos((prev) => [...prev, ''])}
                                            className="cursor-pointer rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-100"
                                        >
                                            + Agregar paso
                                        </button>
                                    </div>
                                    <div className="space-y-1.5">
                                        {informePasos.map((paso, idx) => (
                                            <div key={idx} className="flex items-center gap-1.5">
                                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-200 text-[11px] font-bold text-slate-700">
                                                    {idx + 1}
                                                </span>
                                                <input
                                                    name={`procedimientos[${idx}]`}
                                                    value={paso}
                                                    onChange={(e) => {
                                                        const next = [...informePasos];
                                                        next[idx] = e.target.value;
                                                        setInformePasos(next);
                                                    }}
                                                    className="grow rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                                />
                                                {informePasos.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setInformePasos((prev) => prev.filter((_, i) => i !== idx))
                                                        }
                                                        title="Eliminar paso"
                                                        className="cursor-pointer rounded-lg border border-rose-200 p-1.5 text-rose-600 transition hover:bg-rose-50"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* 4. Conclusión y Recomendaciones */}
                                <div className="rounded-xl border border-slate-200 bg-white p-3">
                                    <div className="mb-2 font-bold text-slate-800 uppercase">
                                        4. Conclusión y Recomendaciones
                                    </div>
                                    <div className="grid gap-2.5 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-1 block font-semibold text-slate-700">
                                                Conclusión
                                            </label>
                                            <textarea
                                                name="observaciones"
                                                rows={3}
                                                defaultValue={informeDefaults.observaciones}
                                                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block font-semibold text-slate-700">
                                                Recomendaciones
                                            </label>
                                            <textarea
                                                name="recomendaciones"
                                                rows={3}
                                                defaultValue={informeDefaults.recomendaciones}
                                                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* 5. Evidencias Fotográficas */}
                                <div className="rounded-xl border border-slate-200 bg-white p-3">
                                    <div className="mb-2 flex items-center justify-between">
                                        <span className="flex items-center gap-1.5 font-bold text-sky-700 uppercase">
                                            <Camera className="h-3.5 w-3.5" />
                                            5. Evidencias Fotográficas
                                        </span>
                                        <span className="text-[11px] text-slate-400">Opcionales</span>
                                    </div>
                                    <div className="grid gap-2.5 sm:grid-cols-2">
                                        <div className="rounded-lg border border-slate-200 p-2.5">
                                            <label className="mb-1 block font-semibold text-rose-700">
                                                Imagen 01 — Evidencia del problema
                                            </label>
                                            <input
                                                type="file"
                                                name="imagen_01"
                                                accept="image/*"
                                                className="w-full text-xs"
                                            />
                                            <input
                                                name="imagen_01_caption"
                                                defaultValue="Se puede observar atasco de papel en el bloque D"
                                                placeholder="Descripción breve"
                                                className="mt-1.5 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                            />
                                        </div>
                                        <div className="rounded-lg border border-slate-200 p-2.5">
                                            <label className="mb-1 block font-semibold text-sky-700">
                                                Imagen 02 — Página de estado
                                            </label>
                                            <input
                                                type="file"
                                                name="imagen_02"
                                                accept="image/*"
                                                className="w-full text-xs"
                                            />
                                            <input
                                                name="imagen_02_caption"
                                                defaultValue="La imagen muestra todas las características y configuraciones preestablecidas en la impresora."
                                                placeholder="Descripción breve"
                                                className="mt-1.5 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                                    <button
                                        type="button"
                                        onClick={() => setCreatingInforme(null)}
                                        className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-50"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="cursor-pointer rounded-lg bg-emerald-600 px-5 py-2 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                                    >
                                        {processing ? 'Guardando...' : 'Guardar Informe'}
                                    </button>
                                </div>
                            </>
                        )}
                    </Form>
                )}
            </Modal>
        </AdminLayout>
    );
}
