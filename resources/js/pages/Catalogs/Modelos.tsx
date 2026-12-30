import { Form, router } from '@inertiajs/react';
import { Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import Modal from '../../components/Modal';
import SearchableSelect from '../../components/SearchableSelect';
import AdminLayout from '../../layouts/AdminLayout';
import FormSelect from '../../components/FormSelect';
import type { Marca, Modelo } from '../../types';

export default function Modelos({ modelos, marcas }: { modelos: Modelo[]; marcas: Marca[] }) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Modelo | null>(null);
    const [filter, setFilter] = useState('');
    const [marcaId, setMarcaId] = useState('');

    const marcaOptions = useMemo(() => marcas.map((m) => ({ value: String(m.id), label: m.nombre_marca })), [marcas]);

    const filtered = modelos.filter((m) => {
        const matchesMarca = !marcaId || String(m.marca_id) === marcaId;
        const term = filter.toLowerCase();
        const matchesText =
            !term ||
            m.nombre_modelo.toLowerCase().includes(term) ||
            (m.marca?.nombre_marca ?? '').toLowerCase().includes(term);
        return matchesMarca && matchesText;
    });

    return (
        <AdminLayout
            title="Modelos"
            actions={
                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    title="Nuevo modelo"
                    aria-label="Nuevo modelo"
                    className="theme-btn inline-flex items-center justify-center rounded-xl p-2 text-white shadow-sm"
                >
                    <Plus className="h-4 w-4" />
                </button>
            }
        >
            <div className="glass-static animate-slide-up mx-auto w-fit max-w-full min-w-[min(100%,32rem)] rounded-2xl p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                        <div className="relative min-w-52 flex-1 sm:max-w-xs">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <input
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                placeholder="Filtrar modelo o marca..."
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
                        <SearchableSelect
                            value={marcaId}
                            onChange={setMarcaId}
                            options={marcaOptions}
                            allLabel="Todas las marcas"
                            searchPlaceholder="Buscar marca..."
                            ariaLabel="Filtrar por marca"
                            className="w-full sm:w-52"
                        />
                        {(filter || marcaId) && (
                            <button
                                type="button"
                                onClick={() => {
                                    setFilter('');
                                    setMarcaId('');
                                }}
                                title="Limpiar filtros"
                                aria-label="Limpiar filtros"
                                className="inline-flex items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 p-1.5 text-slate-600 transition hover:bg-white"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>
                    <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/70">
                        {filtered.length} modelos
                    </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-white/80 bg-white/50">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200/70 bg-slate-900/4 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                            <tr>
                                <th className="px-4 py-2 whitespace-nowrap">Marca</th>
                                <th className="px-4 py-2 whitespace-nowrap">Modelo</th>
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
                                        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                                            {item.marca?.nombre_marca ?? '—'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-1.5 font-medium whitespace-nowrap text-slate-800">
                                        {item.nombre_modelo}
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
                                                if (confirm(`¿Eliminar modelo "${item.nombre_modelo}"?`)) {
                                                    router.delete(`/modelos/${item.id}`);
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
                title={editing ? 'Editar Modelo' : 'Nuevo Modelo'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="md"
            >
                <Form
                    action={editing ? `/modelos/${editing.id}` : '/modelos'}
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
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Marca</label>
                                <FormSelect
                                    name="marca_id"
                                    defaultValue={editing?.marca_id ?? ''}
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                >
                                    <option value="">Seleccione marca...</option>
                                    {marcas.map((m) => (
                                        <option key={m.id} value={m.id}>
                                            {m.nombre_marca}
                                        </option>
                                    ))}
                                </FormSelect>
                                {errors.marca_id && <p className="mt-1 text-xs text-rose-600">{errors.marca_id}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Nombre del Modelo
                                </label>
                                <input
                                    name="nombre_modelo"
                                    defaultValue={editing?.nombre_modelo ?? ''}
                                    required
                                    maxLength={100}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                {errors.nombre_modelo && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.nombre_modelo}</p>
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
