import { Form, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Modal from '../../components/Modal';
import AdminLayout from '../../layouts/AdminLayout';
import type { Marca } from '../../types';

export default function Marcas({ marcas }: { marcas: Marca[] }) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Marca | null>(null);
    const [filter, setFilter] = useState('');

    const filtered = marcas.filter((m) => m.nombre_marca.toLowerCase().includes(filter.toLowerCase()));

    return (
        <AdminLayout
            title="Marcas"
            actions={
                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700"
                >
                    + Nueva Marca
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="mb-4 flex items-center justify-between">
                    <input
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        placeholder="Filtrar marca..."
                        className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                    <span className="text-xs text-slate-500">{filtered.length} marcas</span>
                </div>
                <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase">
                        <tr>
                            <th className="px-3 py-2.5">Marca</th>
                            <th className="px-3 py-2.5 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filtered.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50">
                                <td className="px-3 py-2.5 font-semibold text-slate-900">{item.nombre_marca}</td>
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
                                        onClick={() => {
                                            if (confirm(`¿Eliminar marca "${item.nombre_marca}"?`)) {
                                                router.delete(`/marcas/${item.id}`);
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

            <Modal
                open={creating || editing !== null}
                title={editing ? 'Editar Marca' : 'Nueva Marca'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="md"
            >
                <Form
                    action={editing ? `/marcas/${editing.id}` : '/marcas'}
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
                                    Nombre de Marca
                                </label>
                                <input
                                    name="nombre_marca"
                                    defaultValue={editing?.nombre_marca ?? ''}
                                    required
                                    maxLength={50}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                {errors.nombre_marca && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.nombre_marca}</p>
                                )}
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
