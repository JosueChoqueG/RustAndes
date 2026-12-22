import { Form, Link, router } from '@inertiajs/react';
import { FileText, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import AdminLayout from '../../layouts/AdminLayout';
import type { Agencia, Contabillete, Marca, Modelo, Oficina, Paginator, Responsable } from '../../types';

interface Props {
    contabilletes: Paginator<Contabillete>;
    filters: {
        search?: string | null;
        oficina_id?: number | null;
        agencia_id?: number | null;
        estado_contabilletes?: string | null;
    };
    agencias: Agencia[];
    oficinas: Oficina[];
    responsables: Responsable[];
    marcas: Marca[];
    modelos: Modelo[];
    estados: string[];
}

export default function Contabilletes({
    contabilletes,
    filters,
    agencias,
    oficinas,
    responsables,
    marcas,
    modelos,
    estados,
}: Props) {
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<Contabillete | null>(null);

    const [search, setSearch] = useState(filters.search ?? '');
    const [agenciaId, setAgenciaId] = useState(filters.agencia_id?.toString() ?? '');
    const [oficinaId, setOficinaId] = useState(filters.oficina_id?.toString() ?? '');
    const [estado, setEstado] = useState(filters.estado_contabilletes ?? '');

    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (agenciaId) qs.set('agencia_id', agenciaId);
    if (oficinaId) qs.set('oficina_id', oficinaId);
    if (estado) qs.set('estado_contabilletes', estado);

    const applyFilters = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/contabilletes',
            {
                search: search || undefined,
                agencia_id: agenciaId || undefined,
                oficina_id: oficinaId || undefined,
                estado_contabilletes: estado || undefined,
            },
            { preserveState: true },
        );
    };

    return (
        <AdminLayout
            title="Contadoras de Billetes"
            actions={
                <>
                    <a
                        href={`/admin/contabilletes-export/excel?${qs.toString()}`}
                        className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                        ⬇ Exportar CSV / Excel
                    </a>
                    <button
                        type="button"
                        onClick={() => setCreating(true)}
                        className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700"
                    >
                        + Nueva Contadora
                    </button>
                </>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <form onSubmit={applyFilters} className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Serie, marca, modelo, detección..."
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                    <select
                        value={agenciaId}
                        onChange={(e) => setAgenciaId(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Todas las agencias</option>
                        {agencias.map((a) => (
                            <option key={a.id} value={a.id}>
                                {a.codigo_agencia} - {a.nombre_agencia}
                            </option>
                        ))}
                    </select>
                    <select
                        value={oficinaId}
                        onChange={(e) => setOficinaId(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Todas las oficinas</option>
                        {oficinas.map((o) => (
                            <option key={o.id} value={o.id}>
                                {o.nombre_oficina}
                            </option>
                        ))}
                    </select>
                    <select
                        value={estado}
                        onChange={(e) => setEstado(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Todos los estados</option>
                        {estados.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                        >
                            Buscar
                        </button>
                        <Link
                            href="/admin/contabilletes"
                            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600"
                        >
                            Limpiar
                        </Link>
                    </div>
                </form>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase">
                            <tr>
                                <th className="px-3 py-2.5">Serie / Tipo</th>
                                <th className="px-3 py-2.5">Marca / Modelo</th>
                                <th className="px-3 py-2.5">Especificaciones</th>
                                <th className="px-3 py-2.5">Oficina / Responsable</th>
                                <th className="px-3 py-2.5">Estado</th>
                                <th className="px-3 py-2.5 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {contabilletes.data.map((c) => (
                                <tr key={c.id} className="hover:bg-slate-50">
                                    <td className="px-3 py-2.5">
                                        <div className="font-mono font-bold text-slate-900">
                                            {c.serie_contabilletes}
                                        </div>
                                        <div className="text-[11px] text-slate-500">{c.tipo_contabilletes}</div>
                                    </td>
                                    <td className="px-3 py-2.5 font-semibold">
                                        {c.marca?.nombre_marca ?? '—'} {c.modelo?.nombre_modelo ?? ''}
                                    </td>
                                    <td className="px-3 py-2.5 text-[11px]">
                                        <div>
                                            Vel: {c.velocidad_contabilletes ?? '—'} · Det: {c.tipo_deteccion ?? '—'}
                                        </div>
                                        <div className="text-slate-500">
                                            Tolva: {c.capacidad_tolva ?? '—'} · Bandeja: {c.capacidad_bandeja ?? '—'}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <div className="font-medium">{c.oficina?.nombre_oficina ?? '—'}</div>
                                        <div className="text-[11px] text-slate-500">
                                            {c.responsable?.nombre_responsable ?? 'Sin asignar'}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <StatusBadge status={c.estado_contabilletes} />
                                    </td>
                                    <td className="space-x-1 px-3 py-2.5 text-right whitespace-nowrap">
                                        <Link
                                            href={`/admin/contabilletes/${c.id}/hoja-vida`}
                                            title="Hoja de vida"
                                            aria-label="Hoja de vida"
                                            className="inline-flex items-center justify-center rounded-lg border border-amber-200 bg-amber-50 p-1.5 text-amber-800 transition hover:bg-amber-100"
                                        >
                                            <FileText className="h-3.5 w-3.5" />
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => setEditing(c)}
                                            title="Editar"
                                            aria-label="Editar"
                                            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-700 transition hover:bg-slate-100"
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (confirm(`¿Eliminar contadora "${c.serie_contabilletes}"?`)) {
                                                    router.delete(`/admin/contabilletes/${c.id}`);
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

                <Pagination
                    links={contabilletes.links}
                    total={contabilletes.total}
                    from={contabilletes.from}
                    to={contabilletes.to}
                />
            </div>

            <Modal
                open={creating || editing !== null}
                title={editing ? 'Editar Contadora de Billetes' : 'Registrar Contadora de Billetes'}
                onClose={() => {
                    setCreating(false);
                    setEditing(null);
                }}
                maxWidth="2xl"
            >
                <Form
                    action={editing ? `/admin/contabilletes/${editing.id}` : '/admin/contabilletes'}
                    method={editing ? 'put' : 'post'}
                    onSuccess={() => {
                        setCreating(false);
                        setEditing(null);
                    }}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Serie *</label>
                                    <input
                                        name="serie_contabilletes"
                                        defaultValue={editing?.serie_contabilletes ?? ''}
                                        required
                                        maxLength={50}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                    {errors.serie_contabilletes && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.serie_contabilletes}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Tipo *</label>
                                    <input
                                        name="tipo_contabilletes"
                                        defaultValue={editing?.tipo_contabilletes ?? 'Contadora de billetes'}
                                        required
                                        maxLength={50}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Estado</label>
                                    <select
                                        name="estado_contabilletes"
                                        defaultValue={editing?.estado_contabilletes ?? 'Operativo'}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        {estados.map((s) => (
                                            <option key={s} value={s}>
                                                {s}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Oficina *</label>
                                    <select
                                        name="oficina_id"
                                        defaultValue={editing?.oficina_id ?? ''}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Seleccione...</option>
                                        {oficinas.map((o) => (
                                            <option key={o.id} value={o.id}>
                                                {o.nombre_oficina} ({o.agencia?.nombre_agencia})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Marca</label>
                                    <select
                                        name="marca_id"
                                        defaultValue={editing?.marca_id ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Seleccione...</option>
                                        {marcas.map((m) => (
                                            <option key={m.id} value={m.id}>
                                                {m.nombre_marca}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Modelo</label>
                                    <select
                                        name="modelo_id"
                                        defaultValue={editing?.modelo_id ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Seleccione...</option>
                                        {modelos.map((m) => (
                                            <option key={m.id} value={m.id}>
                                                {m.marca?.nombre_marca} - {m.nombre_modelo}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Responsable</label>
                                    <select
                                        name="responsable_id"
                                        defaultValue={editing?.responsable_id ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        <option value="">Sin asignar</option>
                                        {responsables.map((r) => (
                                            <option key={r.id} value={r.id}>
                                                {r.nombre_responsable}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Velocidad</label>
                                    <input
                                        name="velocidad_contabilletes"
                                        defaultValue={editing?.velocidad_contabilletes ?? ''}
                                        maxLength={15}
                                        placeholder="1000 bill/min"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Tipo Detección</label>
                                    <input
                                        name="tipo_deteccion"
                                        defaultValue={editing?.tipo_deteccion ?? ''}
                                        maxLength={50}
                                        placeholder="UV / MG / IR"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-4">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Cap. Tolva</label>
                                    <input
                                        type="number"
                                        name="capacidad_tolva"
                                        defaultValue={editing?.capacidad_tolva ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Cap. Bandeja</label>
                                    <input
                                        type="number"
                                        name="capacidad_bandeja"
                                        defaultValue={editing?.capacidad_bandeja ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Pantalla</label>
                                    <input
                                        name="pantalla_contabilletes"
                                        defaultValue={editing?.pantalla_contabilletes ?? ''}
                                        maxLength={50}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Fecha Compra</label>
                                    <input
                                        type="date"
                                        name="fecha_adquisicion"
                                        defaultValue={editing?.fecha_adquisicion ?? ''}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end pt-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-amber-600 px-5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                                >
                                    {processing ? 'Guardando...' : 'Guardar Contadora'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>
        </AdminLayout>
    );
}
