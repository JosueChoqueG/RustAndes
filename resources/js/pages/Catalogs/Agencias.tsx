import { Form, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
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
                    className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700"
                >
                    + Nueva Agencia
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="mb-4 flex items-center justify-between gap-3">
                    <input
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        placeholder="Filtrar por código o nombre..."
                        className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                    <span className="text-xs text-slate-500">{filtered.length} agencias</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase">
                            <tr>
                                <th className="px-3 py-2.5">Código</th>
                                <th className="px-3 py-2.5">Nombre de Agencia</th>
                                <th className="px-3 py-2.5 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50">
                                    <td className="px-3 py-2.5 font-mono font-semibold text-amber-800">
                                        {item.codigo_agencia}
                                    </td>
                                    <td className="px-3 py-2.5 font-medium text-slate-900">{item.nombre_agencia}</td>
                                    <td className="space-x-1 px-3 py-2.5 text-right whitespace-nowrap">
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
                                            onClick={() => handleDelete(item)}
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
