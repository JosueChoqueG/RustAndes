import { Form, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Modal from '../../components/Modal';
import AdminLayout from '../../layouts/AdminLayout';
import type { TipoEquipo } from '../../types';

export default function TipoEquipos({ tipoequipos }: { tipoequipos: TipoEquipo[] }) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<TipoEquipo | null>(null);

    return (
        <AdminLayout
            title="Tipos de Equipo"
            actions={
                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700"
                >
                    + Nuevo Tipo
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase">
                        <tr>
                            <th className="px-3 py-2.5">Tipo de Equipo</th>
                            <th className="px-3 py-2.5 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {tipoequipos.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50">
                                <td className="px-3 py-2.5 font-semibold text-slate-900">{item.nombre_tipo}</td>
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
                                            if (confirm(`¿Eliminar "${item.nombre_tipo}"?`)) {
                                                router.delete(`/tipoequipos/${item.id}`);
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
                title={editing ? 'Editar Tipo de Equipo' : 'Nuevo Tipo de Equipo'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="md"
            >
                <Form
                    action={editing ? `/tipoequipos/${editing.id}` : '/tipoequipos'}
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
                                    Nombre del Tipo
                                </label>
                                <input
                                    name="nombre_tipo"
                                    defaultValue={editing?.nombre_tipo ?? ''}
                                    required
                                    maxLength={50}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                {errors.nombre_tipo && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.nombre_tipo}</p>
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
