import { Head, Link } from '@inertiajs/react';
import type { InformeImpresora } from '../../types';

export default function InformeImpresoraPrint({ informe }: { informe: InformeImpresora }) {
    const code = `IMP-${String(informe.id).padStart(4, '0')}`;

    return (
        <div className="min-h-screen bg-white p-8 text-xs text-slate-900">
            <Head title={`Imprimir Informe ${code}`} />

            <div className="mx-auto mb-6 flex max-w-4xl justify-between print:hidden">
                <Link
                    href={`/admin/informes-impresora/${informe.id}`}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold"
                >
                    ← Volver al Informe
                </Link>
                <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-lg bg-slate-900 px-4 py-1.5 font-semibold text-white"
                >
                    🖨 Imprimir / Guardar PDF
                </button>
            </div>

            <div className="mx-auto max-w-4xl border border-slate-300 p-8">
                <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
                    <div>
                        <h1 className="font-display text-xl font-extrabold">INFORME TÉCNICO DE IMPRESORA · {code}</h1>
                        <p className="text-slate-600">Unidad de Soporte y Tecnologías de la Información · AndesPC</p>
                    </div>
                    <div className="text-right">
                        <div className="font-bold">Fecha: {informe.fecha_informe}</div>
                        <div>Estado Final: {informe.estado_equipo}</div>
                    </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 border-b border-slate-200 pb-4">
                    <div>
                        <strong>Serie:</strong> {informe.impresora?.serie_impresora}
                    </div>
                    <div>
                        <strong>Equipo:</strong> {informe.impresora?.marca?.nombre_marca}{' '}
                        {informe.impresora?.modelo?.nombre_modelo}
                    </div>
                    <div>
                        <strong>Contador Copias:</strong> {informe.contador_copias ?? 'N/A'}
                    </div>
                    <div>
                        <strong>Oficina:</strong> {informe.impresora?.oficina?.nombre_oficina}
                    </div>
                    <div>
                        <strong>Responsable:</strong>{' '}
                        {informe.impresora?.responsable?.nombre_responsable ?? 'Sin asignar'}
                    </div>
                    <div>
                        <strong>Técnico:</strong> {informe.tecnico_nombre ?? '—'}
                    </div>
                </div>

                <div className="mt-4 space-y-3">
                    <div>
                        <strong>1. Incidencia Reportada ({informe.tipo_informe}):</strong>
                        <p className="mt-1">{informe.incidencias ?? '—'}</p>
                    </div>
                    <div>
                        <strong>2. Diagnóstico Técnico:</strong>
                        <p className="mt-1">{informe.diagnostico ?? '—'}</p>
                    </div>
                    <div>
                        <strong>3. Acciones Realizadas:</strong>
                        <p className="mt-1">{informe.acciones_realizadas ?? '—'}</p>
                    </div>
                    {informe.procedimientos && informe.procedimientos.length > 0 && (
                        <div>
                            <strong>4. Procedimientos:</strong>
                            <ol className="mt-1 list-decimal pl-5">
                                {informe.procedimientos.map((p, i) => (
                                    <li key={i}>{p}</li>
                                ))}
                            </ol>
                        </div>
                    )}
                    {informe.recomendaciones && (
                        <div>
                            <strong>5. Recomendaciones:</strong>
                            <p className="mt-1">{informe.recomendaciones}</p>
                        </div>
                    )}
                </div>

                <div className="mt-16 grid grid-cols-2 gap-12 pt-8 text-center">
                    <div className="border-t border-slate-400 pt-2">
                        <div className="font-bold">{informe.tecnico_nombre ?? 'Soporte TI'}</div>
                        <div className="text-slate-500">Firma del Técnico</div>
                    </div>
                    <div className="border-t border-slate-400 pt-2">
                        <div className="font-bold">
                            {informe.impresora?.responsable?.nombre_responsable ?? 'Usuario Responsable'}
                        </div>
                        <div className="text-slate-500">Conformidad de Oficina</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
