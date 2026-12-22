import { Link, router } from '@inertiajs/react';
import { Eye, Printer, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import AdminLayout from '../../layouts/AdminLayout';
import type { Impresora, InformeImpresora, Paginator } from '../../types';

interface Props {
    informes: Paginator<InformeImpresora>;
    impresoras: Impresora[];
    filters: {
        impresora_id?: number | null;
        tipo_informe?: string | null;
        fecha_inicio?: string | null;
        fecha_fin?: string | null;
    };
    tipos_informe: string[];
}

export default function InformesImpresora({ informes, impresoras, filters, tipos_informe }: Props) {
    const [impresoraId, setImpresoraId] = useState(filters.impresora_id?.toString() ?? '');
    const [tipoInforme, setTipoInforme] = useState(filters.tipo_informe ?? '');
    const [fechaInicio, setFechaInicio] = useState(filters.fecha_inicio ?? '');
    const [fechaFin, setFechaFin] = useState(filters.fecha_fin ?? '');

    const applyFilters = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/admin/informes-impresora',
            {
                impresora_id: impresoraId || undefined,
                tipo_informe: tipoInforme || undefined,
                fecha_inicio: fechaInicio || undefined,
                fecha_fin: fechaFin || undefined,
            },
            { preserveState: true },
        );
    };

    return (
        <AdminLayout
            title="Historial de Informes Técnicos de Impresoras"
            actions={
                impresoras.length > 0 ? (
                    <Link
                        href={`/admin/impresoras/${impresoras[0].id}/informes/create`}
                        className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                    >
                        + Crear Informe desde Impresoras
                    </Link>
                ) : undefined
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <form onSubmit={applyFilters} className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <select
                        value={impresoraId}
                        onChange={(e) => setImpresoraId(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Todas las impresoras</option>
                        {impresoras.map((imp) => (
                            <option key={imp.id} value={imp.id}>
                                {imp.serie_impresora} - {imp.marca?.nombre_marca} {imp.modelo?.nombre_modelo}
                            </option>
                        ))}
                    </select>
                    <select
                        value={tipoInforme}
                        onChange={(e) => setTipoInforme(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    >
                        <option value="">Todos los tipos</option>
                        {tipos_informe.map((t) => (
                            <option key={t} value={t}>
                                {t}
                            </option>
                        ))}
                    </select>
                    <input
                        type="date"
                        value={fechaInicio}
                        onChange={(e) => setFechaInicio(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                    <input
                        type="date"
                        value={fechaFin}
                        onChange={(e) => setFechaFin(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                        >
                            Filtrar
                        </button>
                        <Link
                            href="/admin/informes-impresora"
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
                                <th className="px-3 py-2.5">Código / Fecha</th>
                                <th className="px-3 py-2.5">Impresora</th>
                                <th className="px-3 py-2.5">Tipo</th>
                                <th className="px-3 py-2.5">Estado Equipo</th>
                                <th className="px-3 py-2.5">Técnico</th>
                                <th className="px-3 py-2.5 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {informes.data.map((inf) => (
                                <tr key={inf.id} className="hover:bg-slate-50">
                                    <td className="px-3 py-2.5">
                                        <div className="font-mono font-bold">IMP-{String(inf.id).padStart(4, '0')}</div>
                                        <div className="text-[11px] text-slate-500">{inf.fecha_informe}</div>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <div className="font-semibold">
                                            {inf.impresora?.serie_impresora} · {inf.impresora?.marca?.nombre_marca}{' '}
                                            {inf.impresora?.modelo?.nombre_modelo}
                                        </div>
                                        <div className="text-[11px] text-slate-500">
                                            {inf.impresora?.oficina?.nombre_oficina}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <StatusBadge status={inf.tipo_informe} />
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <StatusBadge status={inf.estado_equipo} />
                                    </td>
                                    <td className="px-3 py-2.5">{inf.tecnico_nombre ?? '—'}</td>
                                    <td className="space-x-1 px-3 py-2.5 text-right whitespace-nowrap">
                                        <Link
                                            href={`/admin/informes-impresora/${inf.id}`}
                                            title="Ver informe"
                                            aria-label="Ver informe"
                                            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-700 transition hover:bg-slate-100"
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                        </Link>
                                        <Link
                                            href={`/admin/informes-impresora/${inf.id}/imprimir`}
                                            title="Imprimir"
                                            aria-label="Imprimir"
                                            className="inline-flex items-center justify-center rounded-lg border border-amber-200 bg-amber-50 p-1.5 text-amber-800 transition hover:bg-amber-100"
                                        >
                                            <Printer className="h-3.5 w-3.5" />
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (confirm('¿Eliminar este informe técnico?')) {
                                                    router.delete(`/admin/informes-impresora/${inf.id}`);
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

                <Pagination links={informes.links} total={informes.total} from={informes.from} to={informes.to} />
            </div>
        </AdminLayout>
    );
}
