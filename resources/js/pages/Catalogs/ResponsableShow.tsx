import { Link } from '@inertiajs/react';
import StatusBadge from '../../components/StatusBadge';
import AdminLayout from '../../layouts/AdminLayout';
import type { Responsable } from '../../types';

export default function ResponsableShow({ responsable }: { responsable: Responsable }) {
    const pcs = responsable.computadoras ?? [];
    const imps = responsable.impresoras ?? [];
    const conts = responsable.contabilletes ?? [];

    return (
        <AdminLayout
            title={`Ficha de Responsable: ${responsable.nombre_responsable}`}
            actions={
                <Link
                    href="/responsables"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
                >
                    ← Volver a Responsables
                </Link>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="grid gap-4 sm:grid-cols-4">
                    <div>
                        <div className="text-xs text-slate-500">DNI</div>
                        <div className="font-mono text-sm font-bold">{responsable.dni ?? '—'}</div>
                    </div>
                    <div>
                        <div className="text-xs text-slate-500">Cargo</div>
                        <div className="text-sm font-semibold">{responsable.cargo ?? '—'}</div>
                    </div>
                    <div>
                        <div className="text-xs text-slate-500">Oficina</div>
                        <div className="text-sm font-semibold">{responsable.oficina?.nombre_oficina ?? '—'}</div>
                    </div>
                    <div>
                        <div className="text-xs text-slate-500">Agencia</div>
                        <div className="text-sm font-semibold">
                            {responsable.oficina?.agencia?.nombre_agencia ?? '—'}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h2 className="font-display text-sm font-bold">Computadoras Asignadas ({pcs.length})</h2>
                    <ul className="mt-3 space-y-2 text-xs">
                        {pcs.length === 0 && <li className="text-slate-400">Sin computadoras asignadas.</li>}
                        {pcs.map((pc) => (
                            <li
                                key={pc.id}
                                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3"
                            >
                                <div>
                                    <div className="font-bold text-slate-900">{pc.nombre_dispositivo}</div>
                                    <div className="text-slate-500">
                                        Serie: {pc.numero_serie ?? 'S/N'} · {pc.modelo?.marca?.nombre_marca}{' '}
                                        {pc.modelo?.nombre_modelo}
                                    </div>
                                </div>
                                <StatusBadge status={pc.estado_equipo} />
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h2 className="font-display text-sm font-bold">Impresoras Asignadas ({imps.length})</h2>
                    <ul className="mt-3 space-y-2 text-xs">
                        {imps.length === 0 && <li className="text-slate-400">Sin impresoras asignadas.</li>}
                        {imps.map((imp) => (
                            <li
                                key={imp.id}
                                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3"
                            >
                                <div>
                                    <div className="font-bold text-slate-900">
                                        {imp.marca?.nombre_marca} {imp.modelo?.nombre_modelo}
                                    </div>
                                    <div className="text-slate-500">
                                        Serie: {imp.serie_impresora} · {imp.tipo_impresora}
                                    </div>
                                </div>
                                <StatusBadge status={imp.estado_impresora} />
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h2 className="font-display text-sm font-bold">Contadoras de Billetes ({conts.length})</h2>
                    <ul className="mt-3 space-y-2 text-xs">
                        {conts.length === 0 && <li className="text-slate-400">Sin contadoras asignadas.</li>}
                        {conts.map((c) => (
                            <li
                                key={c.id}
                                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3"
                            >
                                <div>
                                    <div className="font-bold text-slate-900">
                                        {c.marca?.nombre_marca} {c.modelo?.nombre_modelo}
                                    </div>
                                    <div className="text-slate-500">Serie: {c.serie_contabilletes}</div>
                                </div>
                                <StatusBadge status={c.estado_contabilletes} />
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </AdminLayout>
    );
}
