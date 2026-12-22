import { Form, Link, router } from '@inertiajs/react';
import { Eye, FileText, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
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
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Computadora | null>(null);
    const [viewing, setViewing] = useState<Computadora | null>(null);

    const [search, setSearch] = useState(filters.search ?? '');
    const [agenciaId, setAgenciaId] = useState(filters.agencia_id?.toString() ?? '');
    const [oficinaId, setOficinaId] = useState(filters.oficina_id?.toString() ?? '');
    const [estadoEquipo, setEstadoEquipo] = useState(filters.estado_equipo ?? '');

    const queryParams = new URLSearchParams();
    if (search) queryParams.set('search', search);
    if (agenciaId) queryParams.set('agencia_id', agenciaId);
    if (oficinaId) queryParams.set('oficina_id', oficinaId);
    if (estadoEquipo) queryParams.set('estado_equipo', estadoEquipo);
    const exportUrl = `/admin/computadoras-export/excel?${queryParams.toString()}`;

    const applyFilters = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/computadoras',
            {
                search: search || undefined,
                agencia_id: agenciaId || undefined,
                oficina_id: oficinaId || undefined,
                estado_equipo: estadoEquipo || undefined,
            },
            { preserveState: true },
        );
    };

    return (
        <AdminLayout
            title="Inventario de Computadoras"
            actions={
                <>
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
                </>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <form onSubmit={applyFilters} className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Serie, hostname, IP, MAC, responsable..."
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                    <select
                        value={agenciaId}
                        onChange={(e) => setAgenciaId(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Todas las agencias</option>
                        {agencias.map((a) => (
                            <option key={a.id} value={a.id}>
                                {a.codigo_agencia} - {a.nombre_agencia}
                            </option>
                        ))}
                    </select>
                    <select
                        value={oficinaId}
                        onChange={(e) => setOficinaId(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Todas las oficinas</option>
                        {oficinas.map((o) => (
                            <option key={o.id} value={o.id}>
                                {o.nombre_oficina}
                            </option>
                        ))}
                    </select>
                    <select
                        value={estadoEquipo}
                        onChange={(e) => setEstadoEquipo(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Todos los estados</option>
                        {estados.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                            Buscar
                        </button>
                        <Link
                            href="/admin/computadoras"
                            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                        >
                            Limpiar
                        </Link>
                    </div>
                </form>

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
                                        <Link
                                            href={`/admin/computadoras/${eq.id}/hoja-vida`}
                                            title="Hoja de vida"
                                            aria-label="Hoja de vida"
                                            className="inline-flex items-center justify-center rounded-lg border border-amber-200 bg-amber-50 p-1.5 text-amber-800 transition hover:bg-amber-100"
                                        >
                                            <FileText className="h-3.5 w-3.5" />
                                        </Link>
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
                                                    router.delete(`/admin/computadoras/${eq.id}`);
                                                }
                                            }}
                                            title="Eliminar"
                                            aria-label="Eliminar"
                                            className="inline-flex items-center justify-center rounded-lg border border-rose-200 p-1.5 text-rose-700 transition hover:bg-rose-50"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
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
                open={creating || editing !== null}
                title={editing ? 'Editar Computadora' : 'Registrar Computadora'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="4xl"
            >
                <Form
                    action={editing ? `/admin/computadoras/${editing.id}` : '/admin/computadoras'}
                    method={editing ? 'put' : 'post'}
                    onSuccess={() => {
                        setCreating(false);
                        setEditing(null);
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
