import { Form, Link, router } from '@inertiajs/react';
import { Monitor, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import AdminLayout from '../../layouts/AdminLayout';
import type { Oficina, Paginator, Responsable } from '../../types';

interface Props {
    responsables: Paginator<Responsable>;
    oficinas: Oficina[];
    cargos: string[];
    filters: {
        search?: string | null;
        oficina_id?: number | null;
        cargo?: string | null;
    };
}

export default function Responsables({ responsables, oficinas, cargos, filters }: Props) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Responsable | null>(null);
    const [search, setSearch] = useState(filters.search ?? '');
    const [oficinaId, setOficinaId] = useState(filters.oficina_id?.toString() ?? '');
    const [cargo, setCargo] = useState(filters.cargo ?? '');

    const applySearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/responsables',
            {
                search: search || undefined,
                oficina_id: oficinaId || undefined,
                cargo: cargo || undefined,
            },
            { preserveState: true },
        );
    };

    return (
        <AdminLayout
            title="Responsables de Activos"
            actions={
                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700"
                >
                    + Nuevo Responsable
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <form onSubmit={applySearch} className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar DNI, nombre, cargo, oficina..."
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                    <select
                        value={oficinaId}
                        onChange={(e) => setOficinaId(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Todas las oficinas</option>
                        {oficinas.map((o) => (
                            <option key={o.id} value={o.id}>
                                {o.nombre_oficina} ({o.agencia?.nombre_agencia})
                            </option>
                        ))}
                    </select>
                    <select
                        value={cargo}
                        onChange={(e) => setCargo(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Todos los cargos</option>
                        {cargos.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                            Filtrar
                        </button>
                        <Link
                            href="/responsables"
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
                                <th className="px-3 py-2.5">DNI</th>
                                <th className="px-3 py-2.5">Nombre</th>
                                <th className="px-3 py-2.5">Cargo</th>
                                <th className="px-3 py-2.5">Oficina / Agencia</th>
                                <th className="px-3 py-2.5 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {responsables.data.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50">
                                    <td className="px-3 py-2.5 font-mono">{item.dni ?? '—'}</td>
                                    <td className="px-3 py-2.5 font-semibold text-slate-900">
                                        <Link
                                            href={`/responsables/${item.id}`}
                                            className="hover:text-amber-700 hover:underline"
                                        >
                                            {item.nombre_responsable}
                                        </Link>
                                    </td>
                                    <td className="px-3 py-2.5">{item.cargo ?? '—'}</td>
                                    <td className="px-3 py-2.5 text-slate-600">
                                        {item.oficina
                                            ? `${item.oficina.nombre_oficina ?? ''} · ${item.oficina.agencia?.nombre_agencia ?? ''}`
                                            : '—'}
                                    </td>
                                    <td className="space-x-1 px-3 py-2.5 text-right whitespace-nowrap">
                                        <Link
                                            href={`/responsables/${item.id}`}
                                            title="Ver activos asignados"
                                            aria-label="Ver activos asignados"
                                            className="inline-flex items-center justify-center rounded-lg border border-amber-200 bg-amber-50 p-1.5 text-amber-800 transition hover:bg-amber-100"
                                        >
                                            <Monitor className="h-3.5 w-3.5" />
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => setEditing(item)}
                                            title="Editar"
                                            aria-label="Editar"
                                            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-700 transition hover:bg-slate-100"
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (confirm(`¿Eliminar a "${item.nombre_responsable}"?`)) {
                                                    router.delete(`/responsables/${item.id}`);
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
                    links={responsables.links}
                    total={responsables.total}
                    from={responsables.from}
                    to={responsables.to}
                />
            </div>

            <Modal
                open={creating || editing !== null}
                title={editing ? 'Editar Responsable' : 'Nuevo Responsable'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="md"
            >
                <Form
                    action={editing ? `/responsables/${editing.id}` : '/responsables'}
                    method={editing ? 'put' : 'post'}
                    onSuccess={() => {
                        setCreating(false);
                        setEditing(null);
                    }}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">DNI</label>
                                <input
                                    name="dni"
                                    defaultValue={editing?.dni ?? ''}
                                    maxLength={20}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                {errors.dni && <p className="mt-1 text-xs text-rose-600">{errors.dni}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Nombre Completo
                                </label>
                                <input
                                    name="nombre_responsable"
                                    defaultValue={editing?.nombre_responsable ?? ''}
                                    required
                                    maxLength={100}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                {errors.nombre_responsable && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.nombre_responsable}</p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Cargo</label>
                                <input
                                    name="cargo"
                                    list="cargos-list"
                                    defaultValue={editing?.cargo ?? ''}
                                    maxLength={150}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                <datalist id="cargos-list">
                                    {cargos.map((c) => (
                                        <option key={c} value={c} />
                                    ))}
                                </datalist>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Oficina</label>
                                <select
                                    name="oficina_id"
                                    defaultValue={editing?.oficina_id ?? ''}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                >
                                    <option value="">Sin oficina asignada</option>
                                    {oficinas.map((o) => (
                                        <option key={o.id} value={o.id}>
                                            {o.nombre_oficina} ({o.agencia?.nombre_agencia})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-end pt-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                                >
                                    {processing ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>
        </AdminLayout>
    );
}
