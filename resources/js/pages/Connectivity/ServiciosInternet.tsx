import { Form, router } from '@inertiajs/react';
import { Loader2, Pencil, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import { useReactiveFilters } from '../../hooks/useReactiveFilters';
import AdminLayout from '../../layouts/AdminLayout';
import FormSelect from '../../components/FormSelect';
import type { Agencia, Oficina, Paginator, ServicioInternet } from '../../types';

interface Props {
    servicios: Paginator<ServicioInternet>;
    oficinas: Oficina[];
    agencias: Agencia[];
    filters: {
        search?: string | null;
        oficina_id?: number | null;
        agencia_id?: number | null;
        tipo_instalacion?: string | null;
    };
    tipos_instalacion: string[];
}

export default function ServiciosInternet({ servicios, oficinas, agencias, filters, tipos_instalacion }: Props) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<ServicioInternet | null>(null);
    const [revealId, setRevealId] = useState<number | null>(null);

    const [search, setSearch] = useState(filters.search ?? '');
    const [agenciaId, setAgenciaId] = useState(filters.agencia_id?.toString() ?? '');
    const [oficinaId, setOficinaId] = useState(filters.oficina_id?.toString() ?? '');
    const [tipoInst, setTipoInst] = useState(filters.tipo_instalacion ?? '');

    const { apply, applyDebounced, reset, loading } = useReactiveFilters('/servicios-internet');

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

    const tipoOptions = useMemo(() => tipos_instalacion.map((t) => ({ value: t, label: t })), [tipos_instalacion]);

    const hasFilters = Boolean(search || agenciaId || oficinaId || tipoInst);

    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (agenciaId) qs.set('agencia_id', agenciaId);
    if (oficinaId) qs.set('oficina_id', oficinaId);
    if (tipoInst) qs.set('tipo_instalacion', tipoInst);

    const handleReset = () => {
        setSearch('');
        setAgenciaId('');
        setOficinaId('');
        setTipoInst('');
        reset();
    };

    return (
        <AdminLayout title="Servicios de Internet y Conectividad">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="mb-4 flex flex-wrap items-center justify-end gap-2.5">
                    <a
                        href={`/servicios-internet-export/excel?${qs.toString()}`}
                        className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                        ⬇ Exportar CSV / Excel
                    </a>
                    <button
                        type="button"
                        onClick={() => setCreating(true)}
                        className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700"
                    >
                        + Nuevo Enlace
                    </button>
                </div>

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
                                    tipo_instalacion: tipoInst,
                                });
                            }}
                            placeholder="Proveedor, SSID, IP, oficina..."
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
                                        tipo_instalacion: tipoInst,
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
                                tipo_instalacion: tipoInst,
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
                                tipo_instalacion: tipoInst,
                            });
                        }}
                        options={oficinaOptions}
                        allLabel="Todas las oficinas"
                        searchPlaceholder="Buscar oficina..."
                        ariaLabel="Filtrar por oficina"
                        className="w-full sm:w-52"
                    />
                    <SearchableSelect
                        value={tipoInst}
                        onChange={(val) => {
                            setTipoInst(val);
                            apply({
                                search,
                                agencia_id: agenciaId,
                                oficina_id: oficinaId,
                                tipo_instalacion: val,
                            });
                        }}
                        options={tipoOptions}
                        allLabel="Todos los tipos"
                        searchPlaceholder="Buscar tipo..."
                        ariaLabel="Filtrar por tipo de instalación"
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
                                <th className="px-3 py-2.5">Agencia / Oficina</th>
                                <th className="px-3 py-2.5">Proveedor</th>
                                <th className="px-3 py-2.5">Plan & Tecnología</th>
                                <th className="px-3 py-2.5">IP / Wi-Fi</th>
                                <th className="px-3 py-2.5">Credenciales</th>
                                <th className="px-3 py-2.5 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {servicios.data.map((s) => {
                                const shown = revealId === s.id;
                                return (
                                    <tr key={s.id} className="hover:bg-slate-50">
                                        <td className="px-3 py-2.5">
                                            <div className="font-bold text-slate-900">
                                                {s.oficina?.nombre_oficina ?? '—'}
                                            </div>
                                            <div className="text-[11px] text-slate-500">
                                                {s.oficina?.agencia?.nombre_agencia}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="font-semibold">{s.nombre_proveedor}</div>
                                            <div className="text-[11px] text-slate-500">
                                                Tel: {s.telefono_proveedor ?? '—'}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <div className="font-semibold text-amber-800">{s.megas_contratado}</div>
                                            <div className="text-[11px] text-slate-500">
                                                {s.tipo_instalacion ?? '—'}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5 font-mono text-[11px]">
                                            <div>IP: {s.direccion_ip ?? '—'}</div>
                                            <div className="text-slate-500">SSID: {s.nombre_wifi ?? '—'}</div>
                                        </td>
                                        <td className="px-3 py-2.5 font-mono text-[11px]">
                                            {shown ? (
                                                <div>
                                                    <div>WiFi: {s.contrasena_wifi ?? '—'}</div>
                                                    <div>Router: {s.contrasena_router ?? '—'}</div>
                                                </div>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => setRevealId(s.id)}
                                                    className="text-amber-700 underline"
                                                >
                                                    Mostrar claves
                                                </button>
                                            )}
                                        </td>
                                        <td className="space-x-1 px-3 py-2.5 text-right whitespace-nowrap">
                                            <button
                                                type="button"
                                                onClick={() => setEditing(s)}
                                                title="Editar"
                                                aria-label="Editar"
                                                className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-700 transition hover:bg-slate-100"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (confirm('¿Eliminar este enlace?')) {
                                                        router.delete(`/servicios-internet/${s.id}`);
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
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <Pagination links={servicios.links} total={servicios.total} from={servicios.from} to={servicios.to} />
            </div>

            <Modal
                open={creating || editing !== null}
                title={editing ? 'Editar Servicio de Internet' : 'Registrar Servicio de Internet'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="2xl"
            >
                <Form
                    action={editing ? `/servicios-internet/${editing.id}` : '/servicios-internet'}
                    method={editing ? 'put' : 'post'}
                    onSuccess={() => {
                        setCreating(false);
                        setEditing(null);
                    }}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Oficina *</label>
                                    <FormSelect
                                        name="oficina_id"
                                        defaultValue={editing?.oficina_id ?? ''}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Seleccione oficina...</option>
                                        {oficinas.map((o) => (
                                            <option key={o.id} value={o.id}>
                                                {o.nombre_oficina} ({o.agencia?.nombre_agencia})
                                            </option>
                                        ))}
                                    </FormSelect>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Proveedor *</label>
                                    <input
                                        name="nombre_proveedor"
                                        defaultValue={editing?.nombre_proveedor ?? ''}
                                        required
                                        maxLength={100}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                    {errors.nombre_proveedor && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.nombre_proveedor}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Tipo de Instalación *</label>
                                    <FormSelect
                                        name="tipo_instalacion"
                                        defaultValue={editing?.tipo_instalacion ?? 'Fibra óptica'}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        {tipos_instalacion.map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </FormSelect>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Velocidad Contratada *</label>
                                    <input
                                        name="megas_contratado"
                                        defaultValue={editing?.megas_contratado ?? ''}
                                        required
                                        maxLength={50}
                                        placeholder="200 Mbps"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Teléfono Proveedor</label>
                                    <input
                                        name="telefono_proveedor"
                                        defaultValue={editing?.telefono_proveedor ?? ''}
                                        maxLength={15}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">
                                        Dirección IP Pública / WAN
                                    </label>
                                    <input
                                        name="direccion_ip"
                                        defaultValue={editing?.direccion_ip ?? ''}
                                        maxLength={45}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Nombre Wi-Fi (SSID)</label>
                                    <input
                                        name="nombre_wifi"
                                        defaultValue={editing?.nombre_wifi ?? ''}
                                        maxLength={100}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Contraseña Wi-Fi</label>
                                    <input
                                        name="contrasena_wifi"
                                        defaultValue={editing?.contrasena_wifi ?? ''}
                                        maxLength={100}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Contraseña Router</label>
                                    <input
                                        name="contrasena_router"
                                        defaultValue={editing?.contrasena_router ?? ''}
                                        maxLength={100}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end pt-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-amber-600 px-5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                                >
                                    {processing ? 'Guardando...' : 'Guardar Servicio'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>
        </AdminLayout>
    );
}
