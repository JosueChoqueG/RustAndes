import { Form, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import Modal from '../../components/Modal';
import AdminLayout from '../../layouts/AdminLayout';
import type { Agencia } from '../../types';

export default function Agencias({ agencias }: { agencias: Agencia[] }) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Agencia | null>(null);
    const [filter, setFilter] = useState('');

    const filtered = agencias.filter(
        (a) =>
            a.codigo_agencia.toLowerCase().includes(filter.toLowerCase()) ||
            a.nombre_agencia.toLowerCase().includes(filter.toLowerCase()),
    );

    const handleDelete = (item: Agencia) => {
        if (confirm(`¿Eliminar agencia "${item.nombre_agencia}"?`)) {
            router.delete(`/agencias/${item.id}`);
        }
    };

    return (
        <AdminLayout
            title="Agencias"
            actions={
                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    title="Nueva agencia"
                    aria-label="Nueva agencia"
                    className="theme-btn inline-flex items-center justify-center rounded-xl p-2 text-white shadow-sm"
                >
                    <Plus className="h-4 w-4" />
                </button>
            }
        >
            <div className="glass-static animate-slide-up mx-auto w-fit max-w-full min-w-[min(100%,28rem)] rounded-2xl p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="relative w-full max-w-xs">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <input
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            placeholder="Filtrar por código o nombre..."
                            className="w-full rounded-xl border border-slate-200/90 bg-white/80 py-1.5 pr-8 pl-8 text-xs outline-none focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-500/15"
                        />
                        {filter && (
                            <button
                                type="button"
                                onClick={() => setFilter('')}
                                aria-label="Limpiar búsqueda"
                                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>
                    <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/70">
                        {filtered.length} agencias
                    </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-white/80 bg-white/50">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200/70 bg-slate-900/4 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                            <tr>
                                <th className="px-4 py-2 whitespace-nowrap">Código</th>
                                <th className="px-4 py-2 whitespace-nowrap">Nombre de Agencia</th>
                                <th className="px-4 py-2 text-right whitespace-nowrap">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/50">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="px-3 py-6 text-center text-xs text-slate-400">
                                        Sin coincidencias para mostrar.
                                    </td>
                                </tr>
                            )}
                            {filtered.map((item) => (
                                <tr key={item.id} className="transition hover:bg-white/85">
                                    <td className="px-4 py-1.5 whitespace-nowrap">
                                        <span className="inline-flex rounded-md border border-orange-200/70 bg-orange-50/90 px-2 py-0.5 font-mono text-[11px] font-bold text-orange-700">
                                            {item.codigo_agencia}
                                        </span>
                                    </td>
                                    <td className="px-4 py-1.5 font-medium whitespace-nowrap text-slate-800">
                                        {item.nombre_agencia}
                                    </td>
                                    <td className="space-x-1 px-4 py-1.5 text-right whitespace-nowrap">
                                        <button
                                            type="button"
                                            onClick={() => setEditing(item)}
                                            title="Editar"
                                            aria-label="Editar"
                                            className="inline-flex items-center justify-center rounded-lg border border-slate-200/80 bg-white/80 p-1 text-slate-600 transition hover:border-slate-300 hover:bg-white hover:text-slate-900"
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(item)}
                                            title="Eliminar"
                                            aria-label="Eliminar"
                                            className="inline-flex items-center justify-center rounded-lg border border-rose-200/80 bg-rose-50/60 p-1 text-rose-600 transition hover:bg-rose-100"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                open={creating || editing !== null}
                title={editing ? 'Editar Agencia' : 'Nueva Agencia'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="md"
            >
                <Form
                    action={editing ? `/agencias/${editing.id}` : '/agencias'}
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
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Código de Agencia
                                </label>
                                <input
                                    name="codigo_agencia"
                                    defaultValue={editing?.codigo_agencia ?? ''}
                                    required
                                    maxLength={20}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                {errors.codigo_agencia && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.codigo_agencia}</p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Nombre de Agencia
                                </label>
                                <input
                                    name="nombre_agencia"
                                    defaultValue={editing?.nombre_agencia ?? ''}
                                    required
                                    maxLength={100}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                {errors.nombre_agencia && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.nombre_agencia}</p>
                                )}
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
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
