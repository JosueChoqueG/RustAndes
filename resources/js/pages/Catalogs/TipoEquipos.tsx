import { Form, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import Modal from '../../components/Modal';
import AdminLayout from '../../layouts/AdminLayout';
import type { TipoEquipo } from '../../types';

export default function TipoEquipos({ tipoequipos }: { tipoequipos: TipoEquipo[] }) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<TipoEquipo | null>(null);
    const [filter, setFilter] = useState('');

    const filtered = tipoequipos.filter((t) => t.nombre_tipo.toLowerCase().includes(filter.toLowerCase()));

    return (
        <AdminLayout
            title="Tipos de Equipo"
            actions={
                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    title="Nuevo tipo de equipo"
                    aria-label="Nuevo tipo de equipo"
                    className="theme-btn inline-flex items-center justify-center rounded-xl p-2 text-white shadow-sm"
                >
                    <Plus className="h-4 w-4" />
                </button>
            }
        >
            <div className="glass-static animate-slide-up mx-auto w-fit max-w-full min-w-[min(100%,26rem)] rounded-2xl p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="relative w-full max-w-xs">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <input
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            placeholder="Filtrar tipo de equipo..."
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
                        {filtered.length} tipos
                    </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-white/80 bg-white/50">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200/70 bg-slate-900/4 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                            <tr>
                                <th className="px-4 py-2 whitespace-nowrap">Tipo de Equipo</th>
                                <th className="px-4 py-2 text-right whitespace-nowrap">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/50">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={2} className="px-3 py-6 text-center text-xs text-slate-400">
                                        Sin coincidencias para mostrar.
                                    </td>
                                </tr>
                            )}
                            {filtered.map((item) => (
                                <tr key={item.id} className="transition hover:bg-white/85">
                                    <td className="px-4 py-1.5 font-medium whitespace-nowrap text-slate-800">
                                        {item.nombre_tipo}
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
                                            onClick={() => {
                                                if (confirm(`¿Eliminar "${item.nombre_tipo}"?`)) {
                                                    router.delete(`/tipoequipos/${item.id}`);
                                                }
                                            }}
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
