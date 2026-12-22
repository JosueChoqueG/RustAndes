import { Form, Link, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import AdminLayout from '../../layouts/AdminLayout';
import type { AuthUser, Mantenimiento, Paginator } from '../../types';

interface ActivoSummary {
    nombre: string;
    detalle: string;
    serie: string;
    oficina: string;
}

interface ActivoOption {
    id: number;
    label: string;
    serie: string;
}

interface Props {
    mantenimientos: Paginator<Mantenimiento>;
    activos_map: Record<string, ActivoSummary>;
    filters: {
        mantenible_type?: string | null;
        mantenible_id?: number | null;
        tipo_mantenimiento?: string | null;
        search?: string | null;
    };
    stats: {
        total: number;
        preventivos: number;
        correctivos: number;
        mes_actual: number;
    };
    tecnicos: AuthUser[];
    equipos_options: ActivoOption[];
    impresoras_options: ActivoOption[];
    contabilletes_options: ActivoOption[];
    tipos_mantenimiento: string[];
}

export default function Mantenimientos({
    mantenimientos,
    activos_map,
    filters,
    stats,
    tecnicos,
    equipos_options,
    impresoras_options,
    contabilletes_options,
    tipos_mantenimiento,
}: Props) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Mantenimiento | null>(null);
    const [selectedType, setSelectedType] = useState<string>('equipo');

    const [search, setSearch] = useState(filters.search ?? '');
    const [filterType, setFilterType] = useState(filters.mantenible_type ?? '');
    const [filterTipoMant, setFilterTipoMant] = useState(filters.tipo_mantenimiento ?? '');

    const optionsForType =
        selectedType === 'impresora'
            ? impresoras_options
            : selectedType === 'contabillete'
              ? contabilletes_options
              : equipos_options;

    const applyFilters = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/mantenimientos',
            {
                search: search || undefined,
                mantenible_type: filterType || undefined,
                tipo_mantenimiento: filterTipoMant || undefined,
            },
            { preserveState: true },
        );
    };

    return (
        <AdminLayout
            title="Gestión Unificada de Mantenimientos"
            actions={
                <button
                    type="button"
                    onClick={() => {
                        setSelectedType('equipo');
                        setCreating(true);
                    }}
                    className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700"
                >
                    + Registrar Mantenimiento
                </button>
            }
        >
            <div className="mb-6 grid gap-4 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                    <div className="text-xs text-slate-500">Total Histórico</div>
                    <div className="font-display text-2xl font-extrabold">{stats.total}</div>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                    <div className="text-xs text-emerald-700">Preventivos</div>
                    <div className="font-display text-2xl font-extrabold text-emerald-800">{stats.preventivos}</div>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4">
                    <div className="text-xs text-rose-700">Correctivos</div>
                    <div className="font-display text-2xl font-extrabold text-rose-800">{stats.correctivos}</div>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
                    <div className="text-xs text-amber-800">Este Mes</div>
                    <div className="font-display text-2xl font-extrabold text-amber-900">{stats.mes_actual}</div>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <form onSubmit={applyFilters} className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar descripción, fallas, soluciones..."
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Todos los activos</option>
                        <option value="equipo">Computadoras</option>
                        <option value="impresora">Impresoras</option>
                        <option value="contabillete">Contadoras Billetes</option>
                    </select>
                    <select
                        value={filterTipoMant}
                        onChange={(e) => setFilterTipoMant(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Preventivo y Correctivo</option>
                        {tipos_mantenimiento.map((t) => (
                            <option key={t} value={t}>
                                {t}
                            </option>
                        ))}
                    </select>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                        >
                            Filtrar
                        </button>
                        <Link
                            href="/admin/mantenimientos"
                            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600"
                        >
                            Limpiar
                        </Link>
                    </div>
                </form>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase">
                            <tr>
                                <th className="px-3 py-2.5">Fecha</th>
                                <th className="px-3 py-2.5">Activo</th>
                                <th className="px-3 py-2.5">Tipo</th>
                                <th className="px-3 py-2.5">Descripción & Soluciones</th>
                                <th className="px-3 py-2.5">Técnico</th>
                                <th className="px-3 py-2.5 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {mantenimientos.data.map((m) => {
                                const info = activos_map[`${m.mantenible_type}_${m.mantenible_id}`];
                                return (
                                    <tr key={m.id} className="hover:bg-slate-50">
                                        <td className="px-3 py-2.5 whitespace-nowrap">{m.fecha_mantenimiento}</td>
                                        <td className="px-3 py-2.5">
                                            <div className="font-bold text-slate-900">
                                                {info?.nombre ?? `${m.mantenible_type} #${m.mantenible_id}`}
                                            </div>
                                            <div className="text-[11px] text-slate-500">
                                                <span className="capitalize">{m.mantenible_type}</span> ·{' '}
                                                {info?.serie ?? 'S/N'} · {info?.oficina ?? '—'}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <StatusBadge status={m.tipo_mantenimiento} />
                                        </td>
                                        <td className="max-w-md px-3 py-2.5">
                                            <div className="font-medium text-slate-800">
                                                {m.descripcion_mantenimiento}
                                            </div>
                                            {m.fallas_detectadas && (
                                                <div className="text-[11px] text-rose-700">
                                                    Falla: {m.fallas_detectadas}
                                                </div>
                                            )}
                                            {m.soluciones_aplicadas && (
                                                <div className="text-[11px] text-emerald-700">
                                                    Solución: {m.soluciones_aplicadas}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-3 py-2.5 text-slate-600">{m.tecnico?.name ?? '—'}</td>
                                        <td className="space-x-1 px-3 py-2.5 text-right whitespace-nowrap">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedType(m.mantenible_type);
                                                    setEditing(m);
                                                }}
                                                title="Editar"
                                                aria-label="Editar"
                                                className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-700 transition hover:bg-slate-100"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (confirm('¿Eliminar este mantenimiento?')) {
                                                        router.delete(`/admin/mantenimientos/${m.id}`);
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

                <Pagination
                    links={mantenimientos.links}
                    total={mantenimientos.total}
                    from={mantenimientos.from}
                    to={mantenimientos.to}
                />
            </div>

            <Modal
                open={creating || editing !== null}
                title={editing ? 'Editar Mantenimiento' : 'Registrar Mantenimiento'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="2xl"
            >
                <Form
                    action={editing ? `/admin/mantenimientos/${editing.id}` : '/admin/mantenimientos'}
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
                                    <label className="mb-1 block text-xs font-semibold">Categoría de Activo *</label>
                                    <select
                                        name="mantenible_type"
                                        value={selectedType}
                                        onChange={(e) => setSelectedType(e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="equipo">Computadora</option>
                                        <option value="impresora">Impresora</option>
                                        <option value="contabillete">Contadora de Billetes</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Activo *</label>
                                    <select
                                        name="mantenible_id"
                                        defaultValue={editing?.mantenible_id ?? ''}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Seleccione activo...</option>
                                        {optionsForType.map((opt) => (
                                            <option key={opt.id} value={opt.id}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.mantenible_id && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.mantenible_id}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Tipo Mantenimiento *</label>
                                    <select
                                        name="tipo_mantenimiento"
                                        defaultValue={editing?.tipo_mantenimiento ?? 'Preventivo'}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        {tipos_mantenimiento.map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Fecha *</label>
                                    <input
                                        type="date"
                                        name="fecha_mantenimiento"
                                        defaultValue={editing?.fecha_mantenimiento ?? ''}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Técnico</label>
                                    <select
                                        name="tecnico_id"
                                        defaultValue={editing?.tecnico_id ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Usuario actual</option>
                                        {tecnicos.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold">
                                    Descripción del Mantenimiento *
                                </label>
                                <textarea
                                    name="descripcion_mantenimiento"
                                    rows={2}
                                    defaultValue={editing?.descripcion_mantenimiento ?? ''}
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                />
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Fallas Detectadas</label>
                                    <textarea
                                        name="fallas_detectadas"
                                        rows={2}
                                        defaultValue={editing?.fallas_detectadas ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Soluciones Aplicadas</label>
                                    <textarea
                                        name="soluciones_aplicadas"
                                        rows={2}
                                        defaultValue={editing?.soluciones_aplicadas ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold">Observaciones</label>
                                <input
                                    name="observaciones"
                                    defaultValue={editing?.observaciones ?? ''}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                />
                            </div>

                            <div className="flex justify-end pt-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-amber-600 px-5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                                >
                                    {processing ? 'Guardando...' : 'Guardar Mantenimiento'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>
        </AdminLayout>
    );
}
