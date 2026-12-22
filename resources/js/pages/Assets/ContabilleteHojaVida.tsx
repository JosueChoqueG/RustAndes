import { Link } from '@inertiajs/react';
import StatusBadge from '../../components/StatusBadge';
import AdminLayout from '../../layouts/AdminLayout';
import type { Contabillete, Mantenimiento } from '../../types';

interface Props {
    contabillete: Contabillete;
    tecnico: string;
    historial_mantenimientos: Mantenimiento[];
    fallas_historial: Mantenimiento[];
}

export default function ContabilleteHojaVida({
    contabillete,
    tecnico,
    historial_mantenimientos,
    fallas_historial,
}: Props) {
    return (
        <AdminLayout
            title={`Hoja de Vida · Contadora ${contabillete.serie_contabilletes}`}
            actions={
                <>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                    >
                        🖨 Imprimir / Guardar PDF
                    </button>
                    <Link
                        href="/admin/contabilletes"
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
                    >
                        ← Volver
                    </Link>
                </>
            }
        >
            <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-xs print:border-0 print:shadow-none">
                <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
                    <div>
                        <div className="font-display text-xl font-extrabold text-slate-900">
                            HOJA DE VIDA · CONTADORA DE BILLETES
                        </div>
                        <div className="text-xs text-slate-500">AndesPC · Emitido por: {tecnico}</div>
                    </div>
                    <StatusBadge status={contabillete.estado_contabilletes} />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
                    <div>
                        <span className="text-slate-500">Serie</span>
                        <div className="font-mono font-bold">{contabillete.serie_contabilletes}</div>
                    </div>
                    <div>
                        <span className="text-slate-500">Tipo</span>
                        <div className="font-semibold">{contabillete.tipo_contabilletes}</div>
                    </div>
                    <div>
                        <span className="text-slate-500">Marca / Modelo</span>
                        <div className="font-semibold">
                            {contabillete.marca?.nombre_marca ?? '—'} {contabillete.modelo?.nombre_modelo ?? ''}
                        </div>
                    </div>
                    <div>
                        <span className="text-slate-500">Agencia / Oficina</span>
                        <div className="font-semibold">
                            {contabillete.oficina?.agencia?.nombre_agencia} · {contabillete.oficina?.nombre_oficina}
                        </div>
                    </div>
                    <div>
                        <span className="text-slate-500">Responsable</span>
                        <div className="font-semibold">
                            {contabillete.responsable?.nombre_responsable ?? 'Sin asignar'}
                        </div>
                    </div>
                    <div>
                        <span className="text-slate-500">Velocidad / Detección</span>
                        <div className="font-semibold">
                            {contabillete.velocidad_contabilletes ?? '—'} · {contabillete.tipo_deteccion ?? '—'}
                        </div>
                    </div>
                </div>

                <h3 className="mt-7 border-b border-slate-200 pb-1.5 font-display text-sm font-bold">
                    Historial de Mantenimientos
                </h3>
                <table className="mt-3 w-full text-left text-xs">
                    <thead className="bg-slate-100">
                        <tr>
                            <th className="px-2.5 py-2">Fecha</th>
                            <th className="px-2.5 py-2">Tipo</th>
                            <th className="px-2.5 py-2">Descripción</th>
                            <th className="px-2.5 py-2">Soluciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {historial_mantenimientos.length === 0 && (
                            <tr>
                                <td colSpan={4} className="py-4 text-center text-slate-400">
                                    Sin mantenimientos registrados.
                                </td>
                            </tr>
                        )}
                        {historial_mantenimientos.map((m) => (
                            <tr key={m.id}>
                                <td className="px-2.5 py-2">{m.fecha_mantenimiento}</td>
                                <td className="px-2.5 py-2 font-semibold">{m.tipo_mantenimiento}</td>
                                <td className="px-2.5 py-2">{m.descripcion_mantenimiento}</td>
                                <td className="px-2.5 py-2">{m.soluciones_aplicadas ?? '—'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {fallas_historial.length > 0 && (
                    <>
                        <h3 className="mt-7 border-b border-slate-200 pb-1.5 font-display text-sm font-bold text-rose-800">
                            Fallas Detectadas
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs">
                            {fallas_historial.map((f) => (
                                <li key={f.id} className="rounded-lg border border-rose-100 bg-rose-50/50 p-2.5">
                                    <strong>{f.fecha_mantenimiento}:</strong> {f.fallas_detectadas}
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
        </AdminLayout>
    );
}
