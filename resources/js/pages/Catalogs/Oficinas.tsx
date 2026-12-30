import { Form, router } from '@inertiajs/react';
import { Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import Modal from '../../components/Modal';
import SearchableSelect from '../../components/SearchableSelect';
import AdminLayout from '../../layouts/AdminLayout';
import FormSelect from '../../components/FormSelect';
import type { Agencia, Oficina } from '../../types';

export default function Oficinas({ oficinas, agencias }: { oficinas: Oficina[]; agencias: Agencia[] }) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Oficina | null>(null);
    const [filter, setFilter] = useState('');
    const [agenciaId, setAgenciaId] = useState('');

    const agenciaOptions = useMemo(
        () =>
            agencias.map((a) => ({
                value: String(a.id),
                label: `${a.codigo_agencia} - ${a.nombre_agencia}`,
                keywords: a.codigo_agencia,
            })),
        [agencias],
    );

    const filtered = oficinas.filter((o) => {
        const matchesAgencia = !agenciaId || String(o.agencia_id) === agenciaId;
        const term = filter.toLowerCase();
        const matchesText =
            !term ||
            (o.nombre_oficina ?? '').toLowerCase().includes(term) ||
            (o.agencia?.nombre_agencia ?? '').toLowerCase().includes(term);
        return matchesAgencia && matchesText;
    });

    return (
        <AdminLayout
            title="Oficinas"
            actions={
                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    title="Nueva oficina"
                    aria-label="Nueva oficina"
                    className="theme-btn inline-flex items-center justify-center rounded-xl p-2 text-white shadow-sm"
                >
                    <Plus className="h-4 w-4" />
                </button>
            }
        >
            <div className="glass-static animate-slide-up mx-auto w-fit max-w-full min-w-[min(100%,34rem)] rounded-2xl p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                        <div className="relative min-w-52 flex-1 sm:max-w-xs">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <input
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                placeholder="Filtrar oficina o agencia..."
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
                            value={agenciaId}
                            onChange={setAgenciaId}
                            options={agenciaOptions}
                            allLabel="Todas las agencias"
                            searchPlaceholder="Buscar agencia..."
                            ariaLabel="Filtrar por agencia"
                            className="w-full sm:w-56"
                        />
                        {(filter || agenciaId) && (
                            <button
                                type="button"
                                onClick={() => {
                                    setFilter('');
                                    setAgenciaId('');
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
                        {filtered.length} oficinas
                    </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-white/80 bg-white/50">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200/70 bg-slate-900/4 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                            <tr>
                                <th className="px-4 py-2 whitespace-nowrap">Oficina</th>
                                <th className="px-4 py-2 whitespace-nowrap">Agencia</th>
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
                                    <td className="px-4 py-1.5 font-medium whitespace-nowrap text-slate-800">
                                        {item.nombre_oficina ?? '—'}
                                    </td>
                                    <td className="px-4 py-1.5 whitespace-nowrap text-slate-600">
                                        {item.agencia ? (
                                            <span className="inline-flex items-center gap-1.5">
                                                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                                                    {item.agencia.codigo_agencia}
                                                </span>
                                                <span>{item.agencia.nombre_agencia}</span>
                                            </span>
                                        ) : (
                                            '—'
                                        )}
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
                                                if (confirm(`¿Eliminar oficina "${item.nombre_oficina}"?`)) {
                                                    router.delete(`/oficinas/${item.id}`);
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
                title={editing ? 'Editar Oficina' : 'Nueva Oficina'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="md"
            >
                <Form
                    action={editing ? `/oficinas/${editing.id}` : '/oficinas'}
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
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Agencia</label>
                                <FormSelect
                                    name="agencia_id"
                                    defaultValue={editing?.agencia_id ?? ''}
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                >
                                    <option value="">Seleccione agencia...</option>
                                    {agencias.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.codigo_agencia} - {a.nombre_agencia}
                                        </option>
                                    ))}
                                </FormSelect>
                                {errors.agencia_id && <p className="mt-1 text-xs text-rose-600">{errors.agencia_id}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Nombre de Oficina
                                </label>
                                <input
                                    name="nombre_oficina"
                                    defaultValue={editing?.nombre_oficina ?? ''}
                                    required
                                    maxLength={100}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                {errors.nombre_oficina && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.nombre_oficina}</p>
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
