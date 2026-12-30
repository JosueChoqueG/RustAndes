import { Form, Link, router } from '@inertiajs/react';
import { Loader2, Monitor, Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import { useReactiveFilters } from '../../hooks/useReactiveFilters';
import AdminLayout from '../../layouts/AdminLayout';
import FormSelect from '../../components/FormSelect';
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

    const { apply, applyDebounced, reset, loading } = useReactiveFilters('/responsables');

    const oficinaOptions = useMemo(
        () =>
            oficinas.map((o) => ({
                value: String(o.id),
                label: o.nombre_oficina ?? `Oficina #${o.id}`,
                sublabel: o.agencia?.nombre_agencia,
            })),
        [oficinas],
    );

    const cargoOptions = useMemo(() => cargos.map((c) => ({ value: c, label: c })), [cargos]);

    const hasFilters = Boolean(search || oficinaId || cargo);

    const handleReset = () => {
        setSearch('');
        setOficinaId('');
        setCargo('');
        reset();
    };

    return (
        <AdminLayout
            title="Responsables de Activos"
            actions={
                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    title="Nuevo responsable"
                    aria-label="Nuevo responsable"
                    className="theme-btn inline-flex items-center justify-center rounded-xl p-2 text-white shadow-sm"
                >
                    <Plus className="h-4 w-4" />
                </button>
            }
        >
            <div className="glass-static animate-slide-up mx-auto w-fit max-w-full min-w-[min(100%,42rem)] rounded-2xl p-4">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                    <div className="relative min-w-56 flex-1">
                        {loading ? (
                            <Loader2 className="theme-icon-active pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 animate-spin" />
                        ) : (
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        )}
                        <input
                            value={search}
                            onChange={(e) => {
                                const val = e.target.value;
                                setSearch(val);
                                applyDebounced({ search: val, oficina_id: oficinaId, cargo });
                            }}
                            placeholder="Buscar DNI, nombre, cargo, oficina..."
                            className="w-full rounded-xl border border-slate-200/90 bg-white/80 py-1.5 pr-8 pl-8 text-xs outline-none focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-500/15"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    apply({ search: '', oficina_id: oficinaId, cargo });
                                }}
                                aria-label="Limpiar búsqueda"
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>
                    <SearchableSelect
                        value={oficinaId}
                        onChange={(val) => {
                            setOficinaId(val);
                            apply({ search, oficina_id: val, cargo });
                        }}
                        options={oficinaOptions}
                        allLabel="Todas las oficinas"
                        searchPlaceholder="Buscar oficina..."
                        ariaLabel="Filtrar por oficina"
                        className="w-full sm:w-56"
                    />
                    <SearchableSelect
                        value={cargo}
                        onChange={(val) => {
                            setCargo(val);
                            apply({ search, oficina_id: oficinaId, cargo: val });
                        }}
                        options={cargoOptions}
                        allLabel="Todos los cargos"
                        searchPlaceholder="Buscar cargo..."
                        ariaLabel="Filtrar por cargo"
                        className="w-full sm:w-56"
                    />
                    {hasFilters && (
                        <button
                            type="button"
                            onClick={handleReset}
                            title="Limpiar filtros"
                            aria-label="Limpiar filtros"
                            className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                        >
                            <RotateCcw className="h-4 w-4" />
                        </button>
                    )}
                </div>

                <div className="overflow-x-auto rounded-xl border border-white/80 bg-white/50">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200/70 bg-slate-900/4 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                            <tr>
                                <th className="px-4 py-2 whitespace-nowrap">DNI</th>
                                <th className="px-4 py-2 whitespace-nowrap">Nombre</th>
                                <th className="px-4 py-2 whitespace-nowrap">Cargo</th>
                                <th className="px-4 py-2 whitespace-nowrap">Oficina / Agencia</th>
                                <th className="px-4 py-2 text-right whitespace-nowrap">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/50">
                            {responsables.data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-3 py-6 text-center text-xs text-slate-400">
                                        Sin coincidencias para mostrar.
                                    </td>
                                </tr>
                            )}
                            {responsables.data.map((item) => (
                                <tr key={item.id} className="transition hover:bg-white/85">
                                    <td className="px-4 py-1.5 whitespace-nowrap">
                                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                                            {item.dni ?? '—'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-1.5 font-semibold whitespace-nowrap text-slate-800">
                                        <Link
                                            href={`/responsables/${item.id}`}
                                            className="theme-icon-active hover:underline"
                                        >
                                            {item.nombre_responsable}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-1.5 whitespace-nowrap text-slate-600">
                                        {item.cargo ?? '—'}
                                    </td>
                                    <td className="px-4 py-1.5 whitespace-nowrap text-slate-600">
                                        {item.oficina
                                            ? `${item.oficina.nombre_oficina ?? ''} · ${item.oficina.agencia?.nombre_agencia ?? ''}`
                                            : '—'}
                                    </td>
                                    <td className="space-x-1 px-4 py-1.5 text-right whitespace-nowrap">
                                        <Link
                                            href={`/responsables/${item.id}`}
                                            title="Ver activos asignados"
                                            aria-label="Ver activos asignados"
                                            className="inline-flex items-center justify-center rounded-lg border border-orange-200/80 bg-orange-50/70 p-1 text-orange-700 transition hover:bg-orange-100"
                                        >
                                            <Monitor className="h-3.5 w-3.5" />
                                        </Link>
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
                                                if (confirm(`¿Eliminar a "${item.nombre_responsable}"?`)) {
                                                    router.delete(`/responsables/${item.id}`);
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
                                <FormSelect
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
                                </FormSelect>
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
