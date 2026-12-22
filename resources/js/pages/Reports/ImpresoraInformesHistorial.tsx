import { Link } from '@inertiajs/react';
import { Eye, Printer } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import AdminLayout from '../../layouts/AdminLayout';
import type { Impresora, InformeImpresora } from '../../types';

interface Props {
    impresora: Impresora;
    informes: InformeImpresora[];
    estadisticas: {
        total: number;
        atascos: number;
        fallas: number;
        mantenimientos: number;
        ultimo_fecha: string | null;
    };
}

export default function ImpresoraInformesHistorial({ impresora, informes, estadisticas }: Props) {
    return (
        <AdminLayout
            title={`Historial de Informes · Impresora ${impresora.serie_impresora}`}
            actions={
                <>
                    <Link
                        href={`/admin/impresoras/${impresora.id}/informes/create`}
                        className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                    >
                        + Nuevo Informe
                    </Link>
                    <Link
                        href="/admin/impresoras"
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
                    >
                        ← Impresoras
                    </Link>
                </>
            }
        >
            <div className="mb-6 grid gap-4 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                    <div className="text-xs text-slate-500">Total Informes</div>
                    <div className="font-display text-2xl font-extrabold">{estadisticas.total}</div>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                    <div className="text-xs text-emerald-700">Mantenimientos</div>
                    <div className="font-display text-2xl font-extrabold text-emerald-800">
                        {estadisticas.mantenimientos}
                    </div>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
                    <div className="text-xs text-amber-800">Atascos de Papel</div>
                    <div className="font-display text-2xl font-extrabold text-amber-900">{estadisticas.atascos}</div>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4">
                    <div className="text-xs text-rose-700">Fallas</div>
                    <div className="font-display text-2xl font-extrabold text-rose-800">{estadisticas.fallas}</div>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase">
                        <tr>
                            <th className="px-3 py-2.5">Fecha</th>
                            <th className="px-3 py-2.5">Tipo</th>
                            <th className="px-3 py-2.5">Incidencia</th>
                            <th className="px-3 py-2.5">Estado</th>
                            <th className="px-3 py-2.5">Técnico</th>
                            <th className="px-3 py-2.5 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {informes.length === 0 && (
                            <tr>
                                <td colSpan={6} className="py-6 text-center text-slate-400">
                                    Esta impresora aún no tiene informes técnicos.
                                </td>
                            </tr>
                        )}
                        {informes.map((inf) => (
                            <tr key={inf.id} className="hover:bg-slate-50">
                                <td className="px-3 py-2.5">{inf.fecha_informe}</td>
                                <td className="px-3 py-2.5">
                                    <StatusBadge status={inf.tipo_informe} />
                                </td>
                                <td className="max-w-md truncate px-3 py-2.5">{inf.incidencias}</td>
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
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
