import { Form, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Modal from '../../components/Modal';
import AdminLayout from '../../layouts/AdminLayout';
import type { Hardware } from '../../types';

export default function Hardwares({
    hardwares,
    tipos_almacenamiento,
}: {
    hardwares: Hardware[];
    tipos_almacenamiento: string[];
}) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Hardware | null>(null);
    const [filter, setFilter] = useState('');

    const filtered = hardwares.filter((h) =>
        `${h.procesador ?? ''} ${h.ram_gb ?? ''} ${h.tipo_almacenamiento ?? ''}`
            .toLowerCase()
            .includes(filter.toLowerCase()),
    );

    return (
        <AdminLayout
            title="Perfiles de Hardware"
            actions={
                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700"
                >
                    + Nuevo Hardware
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="mb-4 flex items-center justify-between">
                    <input
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        placeholder="Filtrar procesador, RAM, disco..."
                        className="w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                    <span className="text-xs text-slate-500">{filtered.length} perfiles</span>
                </div>
                <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase">
                        <tr>
                            <th className="px-3 py-2.5">Procesador</th>
                            <th className="px-3 py-2.5">RAM</th>
                            <th className="px-3 py-2.5">Almacenamiento</th>
                            <th className="px-3 py-2.5 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filtered.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50">
                                <td className="px-3 py-2.5 font-medium text-slate-900">{item.procesador ?? 'N/A'}</td>
                                <td className="px-3 py-2.5">{item.ram_gb ?? 0} GB</td>
                                <td className="px-3 py-2.5">
                                    {item.almacenamiento_gb ?? 0} GB{' '}
                                    <span className="font-semibold text-amber-700">
                                        {item.tipo_almacenamiento ?? ''}
                                    </span>
                                </td>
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
                                            if (confirm('¿Eliminar este perfil de hardware?')) {
                                                router.delete(`/hardwares/${item.id}`);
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
                title={editing ? 'Editar Hardware' : 'Nuevo Hardware'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="md"
            >
                <Form
                    action={editing ? `/hardwares/${editing.id}` : '/hardwares'}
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
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Procesador</label>
                                <input
                                    name="procesador"
                                    defaultValue={editing?.procesador ?? ''}
                                    maxLength={100}
                                    placeholder="Intel Core i5-12400"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                {errors.procesador && <p className="mt-1 text-xs text-rose-600">{errors.procesador}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">RAM (GB)</label>
                                    <input
                                        type="number"
                                        name="ram_gb"
                                        min={1}
                                        defaultValue={editing?.ram_gb ?? 8}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                    {errors.ram_gb && <p className="mt-1 text-xs text-rose-600">{errors.ram_gb}</p>}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Almacenamiento (GB)
                                    </label>
                                    <input
                                        type="number"
                                        name="almacenamiento_gb"
                                        min={1}
                                        defaultValue={editing?.almacenamiento_gb ?? 256}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                    {errors.almacenamiento_gb && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.almacenamiento_gb}</p>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Tipo de Almacenamiento
                                </label>
                                <select
                                    name="tipo_almacenamiento"
                                    defaultValue={editing?.tipo_almacenamiento ?? 'SSD'}
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                >
                                    {tipos_almacenamiento.map((t) => (
                                        <option key={t} value={t}>
                                            {t}
                                        </option>
                                    ))}
                                </select>
                                {errors.tipo_almacenamiento && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.tipo_almacenamiento}</p>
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
