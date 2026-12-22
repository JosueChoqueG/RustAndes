import { Link } from '@inertiajs/react';
import StatusBadge from '../../components/StatusBadge';
import AdminLayout from '../../layouts/AdminLayout';
import type { InformeImpresora } from '../../types';

export default function InformeImpresoraShow({ informe }: { informe: InformeImpresora }) {
    const code = `IMP-${String(informe.id).padStart(4, '0')}`;

    return (
        <AdminLayout
            title={`Informe Técnico ${code}`}
            actions={
                <>
                    <Link
                        href={`/admin/informes-impresora/${informe.id}/imprimir`}
                        className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                    >
                        🖨 Vista Imprimible / PDF
                    </Link>
                    <Link
                        href="/admin/informes-impresora"
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
                    >
                        ← Historial
                    </Link>
                </>
            }
        >
            <div className="mx-auto max-w-4xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs text-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                    <div>
                        <div className="font-display text-lg font-bold text-slate-900">
                            Informe {code} · Serie {informe.impresora?.serie_impresora}
                        </div>
                        <div className="text-slate-500">
                            Fecha: {informe.fecha_informe} · Técnico: {informe.tecnico_nombre ?? '—'} · Garantía:{' '}
                            {informe.en_garantia ? 'Sí' : 'No'}
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <StatusBadge status={informe.tipo_informe} />
                        <StatusBadge status={informe.estado_equipo} />
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-50 p-4">
                        <div className="font-bold text-slate-800">Incidencia Reportada</div>
                        <p className="mt-1 text-slate-700">{informe.incidencias ?? '—'}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4">
                        <div className="font-bold text-slate-800">Diagnóstico</div>
                        <p className="mt-1 text-slate-700">{informe.diagnostico ?? '—'}</p>
                    </div>
                </div>

                {informe.procedimientos && informe.procedimientos.length > 0 && (
                    <div>
                        <div className="font-bold text-slate-800">Procedimientos Ejecutados</div>
                        <ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-700">
                            {informe.procedimientos.map((p, idx) => (
                                <li key={idx}>{p}</li>
                            ))}
                        </ol>
                    </div>
                )}

                {(informe.imagen_01_path || informe.imagen_02_path) && (
                    <div className="grid gap-4 sm:grid-cols-2">
                        {informe.imagen_01_path && (
                            <figure className="rounded-xl border border-slate-200 p-3">
                                <img
                                    src={`/storage/${informe.imagen_01_path}`}
                                    alt={informe.imagen_01_caption ?? 'Evidencia 01'}
                                    className="max-h-60 w-full rounded-lg object-contain"
                                />
                                {informe.imagen_01_caption && (
                                    <figcaption className="mt-2 text-center text-slate-500">
                                        {informe.imagen_01_caption}
                                    </figcaption>
                                )}
                            </figure>
                        )}
                        {informe.imagen_02_path && (
                            <figure className="rounded-xl border border-slate-200 p-3">
                                <img
                                    src={`/storage/${informe.imagen_02_path}`}
                                    alt={informe.imagen_02_caption ?? 'Evidencia 02'}
                                    className="max-h-60 w-full rounded-lg object-contain"
                                />
                                {informe.imagen_02_caption && (
                                    <figcaption className="mt-2 text-center text-slate-500">
                                        {informe.imagen_02_caption}
                                    </figcaption>
                                )}
                            </figure>
                        )}
                    </div>
                )}

                {informe.recomendaciones && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                        <div className="font-bold text-amber-900">Recomendaciones</div>
                        <p className="mt-1 text-slate-700">{informe.recomendaciones}</p>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
