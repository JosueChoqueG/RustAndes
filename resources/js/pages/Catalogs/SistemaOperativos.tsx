import { Form, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Modal from '../../components/Modal';
import AdminLayout from '../../layouts/AdminLayout';
import type { SistemaOperativo } from '../../types';

export default function SistemaOperativos({ sistemaoperativos }: { sistemaoperativos: SistemaOperativo[] }) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<SistemaOperativo | null>(null);

    return (
        <AdminLayout
            title="Sistemas Operativos"
            actions={
                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700"
                >
                    + Nuevo SO
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase">
                        <tr>
                            <th className="px-3 py-2.5">Sistema Operativo</th>
                            <th className="px-3 py-2.5">Edición</th>
                            <th className="px-3 py-2.5">Versión</th>
                            <th className="px-3 py-2.5 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {sistemaoperativos.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50">
                                <td className="px-3 py-2.5 font-semibold text-slate-900">{item.nombre_so ?? '—'}</td>
                                <td className="px-3 py-2.5">{item.edicion ?? '—'}</td>
                                <td className="px-3 py-2.5 font-mono">{item.version ?? '—'}</td>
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
                                            if (confirm(`¿Eliminar "${item.nombre_so}"?`)) {
                                                router.delete(`/sistemaoperativos/${item.id}`);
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
                title={editing ? 'Editar Sistema Operativo' : 'Nuevo Sistema Operativo'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="md"
            >
                <Form
                    action={editing ? `/sistemaoperativos/${editing.id}` : '/sistemaoperativos'}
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
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Nombre del SO</label>
                                <input
                                    name="nombre_so"
                                    defaultValue={editing?.nombre_so ?? ''}
                                    required
                                    maxLength={50}
                                    placeholder="Windows 11"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                {errors.nombre_so && <p className="mt-1 text-xs text-rose-600">{errors.nombre_so}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">Edición</label>
                                    <input
                                        name="edicion"
                                        defaultValue={editing?.edicion ?? ''}
                                        maxLength={50}
                                        placeholder="Pro"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">Versión</label>
                                    <input
                                        name="version"
                                        defaultValue={editing?.version ?? ''}
                                        maxLength={20}
                                        placeholder="24H2"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                </div>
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
