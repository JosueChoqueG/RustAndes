import { Form, router } from '@inertiajs/react';
import { Eye, FileText, Loader2, Pencil, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import StatusBadge from '../../components/StatusBadge';
import { usePermissions } from '../../hooks/usePermissions';
import { useReactiveFilters } from '../../hooks/useReactiveFilters';
import AdminLayout from '../../layouts/AdminLayout';
import type {
    Agencia,
    Computadora,
    Hardware,
    Modelo,
    Oficina,
    Paginator,
    Responsable,
    SistemaOperativo,
    TipoEquipo,
} from '../../types';

interface Props {
    equipos: Paginator<Computadora>;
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
    estados: string[];
    opciones_vpn: string[];
}

export default function Computadoras({
    equipos,
    filters,
    agencias,
    oficinas,
    tipos,
    hardwares,
    modelos,
    sistemas,
    responsables,
    estados,
    opciones_vpn,
}: Props) {
    const { can } = usePermissions();
    const canManage = can('computadoras.manage');

    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Computadora | null>(null);
    const [viewing, setViewing] = useState<Computadora | null>(null);
    const [hojaVida, setHojaVida] = useState<Computadora | null>(null);

    const [search, setSearch] = useState(filters.search ?? '');
    const [agenciaId, setAgenciaId] = useState(filters.agencia_id?.toString() ?? '');
    const [oficinaId, setOficinaId] = useState(filters.oficina_id?.toString() ?? '');
    const [estadoEquipo, setEstadoEquipo] = useState(filters.estado_equipo ?? '');

    const { apply, applyDebounced, reset, loading } = useReactiveFilters('/computadoras');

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

    const handleReset = () => {
        setSearch('');
        setAgenciaId('');
        setOficinaId('');
        setEstadoEquipo('');
        reset();
    };

    return (
        <AdminLayout title="Inventario de Computadoras">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                {canManage && (
                    <div className="mb-4 flex flex-wrap items-center justify-end gap-2.5">
                        <a
                            href={exportUrl}
                            className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                        >
                            ⬇ Exportar CSV / Excel
                        </a>
                        <button
                            type="button"
                            onClick={() => setCreating(true)}
                            className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700"
                        >
                            + Nueva Computadora
                        </button>
                    </div>
                )}

                <div className="mb-5 flex flex-wrap items-center gap-2.5">
                    <div className="relative min-w-56 flex-1">
                        {loading ? (
                            <Loader2 className="theme-icon-active pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 animate-spin" />
                        ) : (
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        )}
                        <input
                            value={search}
                            onChange={(e) => {
                                const val = e.target.value;
                                setSearch(val);
                                applyDebounced({
                                    search: val,
                                    agencia_id: agenciaId,
                                    oficina_id: oficinaId,
                                    estado_equipo: estadoEquipo,
                                });
                            }}
                            placeholder="Serie, hostname, IP, MAC, responsable..."
                            className="w-full rounded-xl border border-slate-300 py-2 pr-8 pl-9 text-xs outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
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
                    </div>
                    <SearchableSelect
                        value={agenciaId}
                        onChange={(val) => {
                            const validOficina =
                                val && oficinas.some((o) => String(o.id) === oficinaId && String(o.agencia_id) === val)
                                    ? oficinaId
                                    : '';
                            setAgenciaId(val);
                            setOficinaId(val ? validOficina : oficinaId);
                            apply({
                                search,
                                agencia_id: val,
                                oficina_id: val ? validOficina : oficinaId,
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
                            className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                        >
                            <RotateCcw className="h-4 w-4" />
                        </button>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase">
                            <tr>
                                <th className="px-3 py-2.5">Dispositivo / Serie</th>
                                <th className="px-3 py-2.5">Tipo / Modelo</th>
                                <th className="px-3 py-2.5">Hardware & SO</th>
                                <th className="px-3 py-2.5">Red (IP / MAC)</th>
                                <th className="px-3 py-2.5">Oficina / Responsable</th>
                                <th className="px-3 py-2.5">Estado</th>
                                <th className="px-3 py-2.5 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {equipos.data.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-3 py-8 text-center text-slate-400">
                                        No se encontraron computadoras con esos filtros.
                                    </td>
                                </tr>
                            )}
                            {equipos.data.map((eq) => (
                                <tr key={eq.id} className="hover:bg-slate-50">
                                    <td className="px-3 py-2.5">
                                        <div className="font-bold text-slate-900">{eq.nombre_dispositivo}</div>
                                        <div className="font-mono text-[11px] text-slate-500">
                                            {eq.numero_serie ?? 'S/N'}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <div className="font-semibold text-slate-800">
                                            {eq.modelo?.marca?.nombre_marca} {eq.modelo?.nombre_modelo}
                                        </div>
                                        <div className="text-[11px] text-slate-500">{eq.tipo_equipo?.nombre_tipo}</div>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <div className="text-slate-700">
                                            {eq.hardware?.procesador ?? 'N/A'} · {eq.hardware?.ram_gb ?? 0}GB ·{' '}
                                            {eq.hardware?.almacenamiento_gb ?? 0}GB {eq.hardware?.tipo_almacenamiento}
                                        </div>
                                        <div className="text-[11px] text-slate-500">
                                            {eq.sistema_operativo?.nombre_so} {eq.sistema_operativo?.edicion}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2.5 font-mono text-[11px]">
                                        <div>{eq.direccion_ip ?? '—'}</div>
                                        <div className="text-slate-400">{eq.direccion_mac ?? '—'}</div>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <div className="font-medium text-slate-800">
                                            {eq.oficina?.nombre_oficina ?? '—'}
                                        </div>
                                        <div className="text-[11px] text-slate-500">
                                            {eq.responsable?.nombre_responsable ?? 'Sin asignar'}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <StatusBadge status={eq.estado_equipo} />
                                    </td>
                                    <td className="space-x-1 px-3 py-2.5 text-right whitespace-nowrap">
                                        <button
                                            type="button"
                                            onClick={() => setViewing(eq)}
                                            title="Ver detalle"
                                            aria-label="Ver detalle"
                                            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-700 transition hover:bg-slate-100"
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setHojaVida(eq)}
                                            title="Hoja de vida"
                                            aria-label="Hoja de vida"
                                            className="inline-flex items-center justify-center rounded-lg border border-amber-200 bg-amber-50 p-1.5 text-amber-800 transition hover:bg-amber-100"
                                        >
                                            <FileText className="h-3.5 w-3.5" />
                                        </button>
                                        {canManage && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setEditing(eq)}
                                                    title="Editar"
                                                    aria-label="Editar"
                                                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-700 transition hover:bg-slate-100"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (confirm(`¿Eliminar equipo "${eq.nombre_dispositivo}"?`)) {
                                                            router.delete(`/computadoras/${eq.id}`, {
                                                                preserveScroll: true,
                                                                onSuccess: () => {
                                                                    if (hasFilters) {
                                                                        apply({
                                                                            search,
                                                                            agencia_id: agenciaId,
                                                                            oficina_id: oficinaId,
                                                                            estado_equipo: estadoEquipo,
                                                                        });
                                                                    }
                                                                },
                                                            });
                                                        }
                                                    }}
                                                    title="Eliminar"
                                                    aria-label="Eliminar"
                                                    className="inline-flex items-center justify-center rounded-lg border border-rose-200 p-1.5 text-rose-700 transition hover:bg-rose-50"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination links={equipos.links} total={equipos.total} from={equipos.from} to={equipos.to} />
            </div>

            <Modal
                open={viewing !== null}
                title={`Detalle de Equipo: ${viewing?.nombre_dispositivo ?? ''}`}
                onClose={() => setViewing(null)}
                maxWidth="2xl"
            >
                {viewing && (
                    <div className="space-y-4 text-xs">
                        <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
                            <div>
                                <span className="text-slate-500">N° Serie:</span>
                                <div className="font-mono font-bold">{viewing.numero_serie ?? 'S/N'}</div>
                            </div>
                            <div>
                                <span className="text-slate-500">Estado:</span>
                                <div className="mt-0.5">
                                    <StatusBadge status={viewing.estado_equipo} />
                                </div>
                            </div>
                            <div>
                                <span className="text-slate-500">Fecha Compra:</span>
                                <div className="font-semibold">{viewing.fecha_adquisicion ?? '—'}</div>
                            </div>
                            <div>
                                <span className="text-slate-500">IP / MAC:</span>
                                <div className="font-mono">
                                    {viewing.direccion_ip ?? '—'} / {viewing.direccion_mac ?? '—'}
                                </div>
                            </div>
                            <div>
                                <span className="text-slate-500">VPN Cusco / Abancay:</span>
                                <div className="font-semibold">
                                    {viewing.vpn_cusco ?? 'No'} / {viewing.vpn_abancay ?? 'No'}
                                </div>
                            </div>
                            <div>
                                <span className="text-slate-500">Antivirus:</span>
                                <div className="font-semibold">{viewing.antivirus ?? '—'}</div>
                            </div>
                        </div>

                        {viewing.programas_instalados && (
                            <div>
                                <div className="font-semibold text-slate-700">Programas instalados</div>
                                <pre className="mt-1 max-h-32 overflow-y-auto rounded-lg bg-slate-100 p-2.5 whitespace-pre-wrap text-slate-700">
                                    {viewing.programas_instalados}
                                </pre>
                            </div>
                        )}

                        {viewing.observacion && (
                            <div>
                                <div className="font-semibold text-slate-700">Observaciones</div>
                                <pre className="mt-1 rounded-lg bg-amber-50 p-2.5 whitespace-pre-wrap text-slate-700">
                                    {viewing.observacion}
                                </pre>
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            <Modal
                open={hojaVida !== null}
                title={`Hoja de Vida · ${hojaVida?.nombre_dispositivo ?? ''}`}
                onClose={() => setHojaVida(null)}
                maxWidth="4xl"
            >
                {hojaVida && (
                    <div className="space-y-4 text-xs">
                        <div className="flex items-start justify-between border-b-2 border-slate-900 pb-3">
                            <div>
                                <div className="font-display text-lg font-extrabold text-slate-900">
                                    HOJA DE VIDA DE EQUIPO DE CÓMPUTO
                                </div>
                                <div className="text-slate-500">AndesPC · Unidad de Tecnologías de la Información</div>
                            </div>
                            <StatusBadge status={hojaVida.estado_equipo} />
                        </div>

                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <div>
                                <span className="text-slate-500">Nombre de Dispositivo</span>
                                <div className="font-bold text-slate-900">{hojaVida.nombre_dispositivo}</div>
                            </div>
                            <div>
                                <span className="text-slate-500">N° Serie</span>
                                <div className="font-mono font-bold">{hojaVida.numero_serie ?? 'S/N'}</div>
                            </div>
                            <div>
                                <span className="text-slate-500">Marca / Modelo</span>
                                <div className="font-semibold">
                                    {hojaVida.modelo?.marca?.nombre_marca} {hojaVida.modelo?.nombre_modelo}
                                </div>
                            </div>
                            <div>
                                <span className="text-slate-500">Tipo de Equipo</span>
                                <div className="font-semibold">{hojaVida.tipo_equipo?.nombre_tipo}</div>
                            </div>
                            <div>
                                <span className="text-slate-500">Agencia / Oficina</span>
                                <div className="font-semibold">
                                    {hojaVida.oficina?.agencia?.nombre_agencia} · {hojaVida.oficina?.nombre_oficina}
                                </div>
                            </div>
                            <div>
                                <span className="text-slate-500">Responsable</span>
                                <div className="font-semibold">
                                    {hojaVida.responsable?.nombre_responsable ?? 'Sin asignar'}
                                </div>
                            </div>
                            <div>
                                <span className="text-slate-500">Hardware</span>
                                <div className="font-semibold">
                                    {hojaVida.hardware?.procesador ?? 'N/A'} · {hojaVida.hardware?.ram_gb ?? 0}GB RAM ·{' '}
                                    {hojaVida.hardware?.almacenamiento_gb ?? 0}GB{' '}
                                    {hojaVida.hardware?.tipo_almacenamiento}
                                </div>
                            </div>
                            <div>
                                <span className="text-slate-500">Sistema Operativo</span>
                                <div className="font-semibold">
                                    {hojaVida.sistema_operativo?.nombre_so} {hojaVida.sistema_operativo?.edicion} (
                                    {hojaVida.sistema_operativo?.version})
                                </div>
                            </div>
                            <div>
                                <span className="text-slate-500">Red (IP / MAC)</span>
                                <div className="font-mono">
                                    {hojaVida.direccion_ip ?? '—'} / {hojaVida.direccion_mac ?? '—'}
                                </div>
                            </div>
                        </div>

                        {hojaVida.observacion && (
                            <div>
                                <div className="font-semibold text-slate-700">Observaciones</div>
                                <pre className="mt-1 rounded-lg bg-amber-50 p-2.5 whitespace-pre-wrap text-slate-700">
                                    {hojaVida.observacion}
                                </pre>
                            </div>
                        )}

                        <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                            <a
                                href={`/computadoras/${hojaVida.id}/hoja-vida`}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Ver historial completo / Imprimir
                            </a>
                            <button
                                type="button"
                                onClick={() => setHojaVida(null)}
                                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            <Modal
                open={canManage && (creating || editing !== null)}
                title={editing ? 'Editar Computadora' : 'Registrar Computadora'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="4xl"
            >
                <Form
                    action={editing ? `/computadoras/${editing.id}` : '/computadoras'}
                    method={editing ? 'put' : 'post'}
                    onSuccess={() => {
                        setCreating(false);
                        setEditing(null);
                        if (hasFilters) {
                            apply({
                                search,
                                agencia_id: agenciaId,
                                oficina_id: oficinaId,
                                estado_equipo: estadoEquipo,
                            });
                        }
                    }}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Nombre Dispositivo *</label>
                                    <input
                                        name="nombre_dispositivo"
                                        defaultValue={editing?.nombre_dispositivo ?? ''}
                                        required
                                        maxLength={100}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                    {errors.nombre_dispositivo && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.nombre_dispositivo}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Número de Serie</label>
                                    <input
                                        name="numero_serie"
                                        defaultValue={editing?.numero_serie ?? ''}
                                        maxLength={100}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                    {errors.numero_serie && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.numero_serie}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Estado *</label>
                                    <select
                                        name="estado_equipo"
                                        defaultValue={editing?.estado_equipo ?? 'Operativo'}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        {estados.map((s) => (
                                            <option key={s} value={s}>
                                                {s}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Oficina *</label>
                                    <select
                                        name="oficina_id"
                                        defaultValue={editing?.oficina_id ?? ''}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Seleccione...</option>
                                        {oficinas.map((o) => (
                                            <option key={o.id} value={o.id}>
                                                {o.nombre_oficina} ({o.agencia?.nombre_agencia})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Tipo de Equipo *</label>
                                    <select
                                        name="tipoequipo_id"
                                        defaultValue={editing?.tipoequipo_id ?? ''}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Seleccione...</option>
                                        {tipos.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.nombre_tipo}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Marca / Modelo *</label>
                                    <select
                                        name="modelo_id"
                                        defaultValue={editing?.modelo_id ?? ''}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Seleccione...</option>
                                        {modelos.map((m) => (
                                            <option key={m.id} value={m.id}>
                                                {m.marca?.nombre_marca} - {m.nombre_modelo}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Hardware *</label>
                                    <select
                                        name="hardware_id"
                                        defaultValue={editing?.hardware_id ?? ''}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Seleccione...</option>
                                        {hardwares.map((h) => (
                                            <option key={h.id} value={h.id}>
                                                {h.procesador ?? 'CPU'} | {h.ram_gb}GB | {h.almacenamiento_gb}GB{' '}
                                                {h.tipo_almacenamiento}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Sistema Operativo *</label>
                                    <select
                                        name="sistemaoperativo_id"
                                        defaultValue={editing?.sistemaoperativo_id ?? ''}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Seleccione...</option>
                                        {sistemas.map((so) => (
                                            <option key={so.id} value={so.id}>
                                                {so.nombre_so} {so.edicion} ({so.version})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Responsable</label>
                                    <select
                                        name="responsable_id"
                                        defaultValue={editing?.responsable_id ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Sin asignar</option>
                                        {responsables.map((r) => (
                                            <option key={r.id} value={r.id}>
                                                {r.nombre_responsable}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-4">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Dirección IP</label>
                                    <input
                                        name="direccion_ip"
                                        defaultValue={editing?.direccion_ip ?? ''}
                                        maxLength={45}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Dirección MAC</label>
                                    <input
                                        name="direccion_mac"
                                        defaultValue={editing?.direccion_mac ?? ''}
                                        maxLength={17}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Fecha Adquisición</label>
                                    <input
                                        type="date"
                                        name="fecha_adquisicion"
                                        defaultValue={editing?.fecha_adquisicion ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Antivirus</label>
                                    <input
                                        name="antivirus"
                                        defaultValue={editing?.antivirus ?? ''}
                                        maxLength={100}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">VPN Cusco</label>
                                    <select
                                        name="vpn_cusco"
                                        defaultValue={editing?.vpn_cusco ?? 'No'}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        {opciones_vpn.map((v) => (
                                            <option key={v} value={v}>
                                                {v}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">VPN Abancay</label>
                                    <select
                                        name="vpn_abancay"
                                        defaultValue={editing?.vpn_abancay ?? 'No'}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        {opciones_vpn.map((v) => (
                                            <option key={v} value={v}>
                                                {v}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Depreciación Anual (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        name="depreciacion_anual"
                                        defaultValue={editing?.depreciacion_anual ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Programas Instalados</label>
                                    <textarea
                                        name="programas_instalados"
                                        rows={2}
                                        defaultValue={editing?.programas_instalados ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Observaciones</label>
                                    <textarea
                                        name="observacion"
                                        rows={2}
                                        defaultValue={editing?.observacion ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-amber-600 px-5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                                >
                                    {processing ? 'Guardando...' : 'Guardar Computadora'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>
        </AdminLayout>
    );
}
