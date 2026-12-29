import { Link, router } from '@inertiajs/react';
import { Eye, Loader2, Printer, RotateCcw, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import StatusBadge from '../../components/StatusBadge';
import { useReactiveFilters } from '../../hooks/useReactiveFilters';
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

    const { apply, reset, loading } = useReactiveFilters('/informes-impresora');

    const impresoraOptions = useMemo(
        () =>
            impresoras.map((imp) => ({
                value: String(imp.id),
                label: `${imp.serie_impresora} - ${imp.marca?.nombre_marca ?? ''} ${imp.modelo?.nombre_modelo ?? ''}`.trim(),
                sublabel: imp.oficina?.nombre_oficina ?? undefined,
                keywords: imp.serie_impresora,
            })),
        [impresoras],
    );

    const tipoOptions = useMemo(() => tipos_informe.map((t) => ({ value: t, label: t })), [tipos_informe]);

    const hasFilters = Boolean(impresoraId || tipoInforme || fechaInicio || fechaFin);

    const handleReset = () => {
        setImpresoraId('');
        setTipoInforme('');
        setFechaInicio('');
        setFechaFin('');
        reset();
    };

    return (
        <AdminLayout title="Historial de Informes Técnicos de Impresoras">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                {impresoras.length > 0 && (
                    <div className="mb-4 flex flex-wrap items-center justify-end gap-2.5">
                        <Link
                            href={`/impresoras/${impresoras[0].id}/informes/create`}
                            className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                        >
                            + Crear Informe desde Impresoras
                        </Link>
                    </div>
                )}

                <div className="mb-5 flex flex-wrap items-center gap-2.5">
                    <SearchableSelect
                        value={impresoraId}
                        onChange={(val) => {
                            setImpresoraId(val);
                            apply({
                                impresora_id: val,
                                tipo_informe: tipoInforme,
                                fecha_inicio: fechaInicio,
                                fecha_fin: fechaFin,
                            });
                        }}
                        options={impresoraOptions}
                        allLabel="Todas las impresoras"
                        searchPlaceholder="Buscar por serie, marca, modelo..."
                        ariaLabel="Filtrar por impresora"
                        className="w-full sm:w-64"
                    />
                    <SearchableSelect
                        value={tipoInforme}
                        onChange={(val) => {
                            setTipoInforme(val);
                            apply({
                                impresora_id: impresoraId,
                                tipo_informe: val,
                                fecha_inicio: fechaInicio,
                                fecha_fin: fechaFin,
                            });
                        }}
                        options={tipoOptions}
                        allLabel="Todos los tipos"
                        searchPlaceholder="Buscar tipo..."
                        ariaLabel="Filtrar por tipo de informe"
                        className="w-full sm:w-48"
                    />
                    <input
                        type="date"
                        value={fechaInicio}
                        onChange={(e) => {
                            const val = e.target.value;
                            setFechaInicio(val);
                            apply({
                                impresora_id: impresoraId,
                                tipo_informe: tipoInforme,
                                fecha_inicio: val,
                                fecha_fin: fechaFin,
                            });
                        }}
                        aria-label="Fecha inicio"
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20"
                    />
                    <input
                        type="date"
                        value={fechaFin}
                        onChange={(e) => {
                            const val = e.target.value;
                            setFechaFin(val);
                            apply({
                                impresora_id: impresoraId,
                                tipo_informe: tipoInforme,
                                fecha_inicio: fechaInicio,
                                fecha_fin: val,
                            });
                        }}
                        aria-label="Fecha fin"
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20"
                    />
                    {loading && <Loader2 className="theme-icon-active h-4 w-4 animate-spin" />}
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
                                            href={`/informes-impresora/${inf.id}`}
                                            title="Ver informe"
                                            aria-label="Ver informe"
                                            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-700 transition hover:bg-slate-100"
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                        </Link>
                                        <Link
                                            href={`/informes-impresora/${inf.id}/imprimir`}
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
                                                    router.delete(`/informes-impresora/${inf.id}`);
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
