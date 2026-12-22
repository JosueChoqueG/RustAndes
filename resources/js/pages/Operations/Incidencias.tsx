import { Form, Link, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import AdminLayout from '../../layouts/AdminLayout';
import type { Agencia, Incidencia, Oficina, Paginator } from '../../types';

interface Props {
    incidencias: Paginator<Incidencia>;
    agencias: Agencia[];
    oficinas: Oficina[];
    filters: {
        search?: string | null;
        estado?: string | null;
        prioridad?: string | null;
        agencia_id?: number | null;
    };
    estados: string[];
    prioridades: string[];
}

export default function Incidencias({ incidencias, agencias, oficinas, filters, estados, prioridades }: Props) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Incidencia | null>(null);
    const [search, setSearch] = useState(filters.search ?? '');
    const [estado, setEstado] = useState(filters.estado ?? '');
    const [prioridad, setPrioridad] = useState(filters.prioridad ?? '');

    const applyFilters = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/incidencias',
            {
                search: search || undefined,
                estado: estado || undefined,
                prioridad: prioridad || undefined,
            },
            { preserveState: true },
        );
    };

    return (
        <AdminLayout
            title="Mesa de Ayuda e Incidencias TI"
            actions={
                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700"
                >
                    + Nueva Incidencia
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <form onSubmit={applyFilters} className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Problema, usuario afectado, módulo..."
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                    <select
                        value={estado}
                        onChange={(e) => setEstado(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Todos los estados</option>
                        {estados.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                    <select
                        value={prioridad}
                        onChange={(e) => setPrioridad(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Todas las prioridades</option>
                        {prioridades.map((p) => (
                            <option key={p} value={p}>
                                {p}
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
                            href="/admin/incidencias"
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
                                <th className="px-3 py-2.5">#</th>
                                <th className="px-3 py-2.5">Problema / Módulo</th>
                                <th className="px-3 py-2.5">Usuario / Sede</th>
                                <th className="px-3 py-2.5">Prioridad</th>
                                <th className="px-3 py-2.5">Estado</th>
                                <th className="px-3 py-2.5">Atendido por</th>
                                <th className="px-3 py-2.5 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {incidencias.data.map((inc) => (
                                <tr key={inc.id} className="hover:bg-slate-50">
                                    <td className="px-3 py-2.5 font-mono text-slate-500">#{inc.id}</td>
                                    <td className="max-w-sm px-3 py-2.5">
                                        <div className="font-bold text-slate-900">{inc.problema ?? 'Sin título'}</div>
                                        <div className="text-[11px] text-slate-500">
                                            {inc.tipo ?? 'General'} · {inc.modulo ?? '—'}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <div className="font-medium">{inc.usuario_afectado ?? '—'}</div>
                                        <div className="text-[11px] text-slate-500">
                                            {inc.agencia_rel?.nombre_agencia ?? inc.agencia ?? '—'} ·{' '}
                                            {inc.oficina_rel?.nombre_oficina ?? inc.sub_agencia ?? ''}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <StatusBadge status={inc.prioridad} />
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <StatusBadge status={inc.estado} />
                                    </td>
                                    <td className="px-3 py-2.5 text-slate-600">{inc.tecnico?.name ?? '—'}</td>
                                    <td className="space-x-1 px-3 py-2.5 text-right whitespace-nowrap">
                                        <button
                                            type="button"
                                            onClick={() => setEditing(inc)}
                                            title="Editar"
                                            aria-label="Editar"
                                            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-700 transition hover:bg-slate-100"
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (confirm('¿Eliminar esta incidencia?')) {
                                                    router.delete(`/admin/incidencias/${inc.id}`);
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

                <Pagination
                    links={incidencias.links}
                    total={incidencias.total}
                    from={incidencias.from}
                    to={incidencias.to}
                />
            </div>

            <Modal
                open={creating || editing !== null}
                title={editing ? 'Editar Incidencia' : 'Registrar Incidencia TI'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="2xl"
            >
                <Form
                    action={editing ? `/admin/incidencias/${editing.id}` : '/admin/incidencias'}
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
                                    <label className="mb-1 block text-xs font-semibold">Tipo</label>
                                    <select
                                        name="tipo"
                                        defaultValue={editing?.tipo ?? 'software'}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="software">Software</option>
                                        <option value="hardware">Hardware</option>
                                        <option value="conectividad">Conectividad</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Módulo / Sistema</label>
                                    <input
                                        name="modulo"
                                        defaultValue={editing?.modulo ?? ''}
                                        placeholder="SFI / Financial / Correo / Red"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Usuario Afectado</label>
                                    <input
                                        name="usuario_afectado"
                                        defaultValue={editing?.usuario_afectado ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold">Problema Reportado *</label>
                                <input
                                    name="problema"
                                    defaultValue={editing?.problema ?? ''}
                                    required
                                    maxLength={255}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                />
                                {errors.problema && <p className="mt-1 text-xs text-rose-600">{errors.problema}</p>}
                            </div>

                            <div className="grid gap-3 sm:grid-cols-4">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Agencia</label>
                                    <select
                                        name="agencia_id"
                                        defaultValue={editing?.agencia_id ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Seleccione...</option>
                                        {agencias.map((a) => (
                                            <option key={a.id} value={a.id}>
                                                {a.nombre_agencia}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Oficina</label>
                                    <select
                                        name="oficina_id"
                                        defaultValue={editing?.oficina_id ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Seleccione...</option>
                                        {oficinas.map((o) => (
                                            <option key={o.id} value={o.id}>
                                                {o.nombre_oficina}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Prioridad</label>
                                    <select
                                        name="prioridad"
                                        defaultValue={editing?.prioridad ?? 'Media'}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        {prioridades.map((p) => (
                                            <option key={p} value={p}>
                                                {p}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Estado *</label>
                                    <select
                                        name="estado"
                                        defaultValue={editing?.estado ?? 'Pendiente'}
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

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Descripción</label>
                                    <textarea
                                        name="descripcion"
                                        rows={2}
                                        defaultValue={editing?.descripcion ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Solución Aplicada</label>
                                    <textarea
                                        name="solucion"
                                        rows={2}
                                        defaultValue={editing?.solucion ?? ''}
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
                                    {processing ? 'Guardando...' : 'Guardar Incidencia'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>
        </AdminLayout>
    );
}
