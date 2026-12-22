import { Link } from '@inertiajs/react';
import StatusBadge from '../../components/StatusBadge';
import AdminLayout from '../../layouts/AdminLayout';
import type { Computadora, Mantenimiento } from '../../types';

interface Props {
    equipo: Computadora;
    tecnico: string;
    historial_mantenimientos: Mantenimiento[];
    fallas_historial: Mantenimiento[];
}

export default function ComputadoraHojaVida({ equipo, tecnico, historial_mantenimientos, fallas_historial }: Props) {
    return (
        <AdminLayout
            title={`Hoja de Vida · ${equipo.nombre_dispositivo}`}
            actions={
                <>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                        🖨 Imprimir / Guardar PDF
                    </button>
                    <Link
                        href="/admin/computadoras"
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
                            HOJA DE VIDA DE EQUIPO DE CÓMPUTO
                        </div>
                        <div className="text-xs text-slate-500">
                            AndesPC · Unidad de Tecnologías de la Información · Emitido por: {tecnico}
                        </div>
                    </div>
                    <StatusBadge status={equipo.estado_equipo} />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 text-xs sm:grid-cols-3">
                    <div>
                        <span className="text-slate-500">Nombre de Dispositivo</span>
                        <div className="font-bold text-slate-900">{equipo.nombre_dispositivo}</div>
                    </div>
                    <div>
                        <span className="text-slate-500">N° Serie</span>
                        <div className="font-mono font-bold">{equipo.numero_serie ?? 'S/N'}</div>
                    </div>
                    <div>
                        <span className="text-slate-500">Marca / Modelo</span>
                        <div className="font-semibold">
                            {equipo.modelo?.marca?.nombre_marca} {equipo.modelo?.nombre_modelo}
                        </div>
                    </div>
                    <div>
                        <span className="text-slate-500">Tipo de Equipo</span>
                        <div className="font-semibold">{equipo.tipo_equipo?.nombre_tipo}</div>
                    </div>
                    <div>
                        <span className="text-slate-500">Agencia / Oficina</span>
                        <div className="font-semibold">
                            {equipo.oficina?.agencia?.nombre_agencia} · {equipo.oficina?.nombre_oficina}
                        </div>
                    </div>
                    <div>
                        <span className="text-slate-500">Responsable</span>
                        <div className="font-semibold">{equipo.responsable?.nombre_responsable ?? 'Sin asignar'}</div>
                    </div>
                    <div>
                        <span className="text-slate-500">Hardware</span>
                        <div className="font-semibold">
                            {equipo.hardware?.procesador} · {equipo.hardware?.ram_gb}GB RAM ·{' '}
                            {equipo.hardware?.almacenamiento_gb}GB {equipo.hardware?.tipo_almacenamiento}
                        </div>
                    </div>
                    <div>
                        <span className="text-slate-500">Sistema Operativo</span>
                        <div className="font-semibold">
                            {equipo.sistema_operativo?.nombre_so} {equipo.sistema_operativo?.edicion} (
                            {equipo.sistema_operativo?.version})
                        </div>
                    </div>
                    <div>
                        <span className="text-slate-500">Red (IP / MAC)</span>
                        <div className="font-mono">
                            {equipo.direccion_ip ?? '—'} / {equipo.direccion_mac ?? '—'}
                        </div>
                    </div>
                </div>

                <h3 className="mt-7 border-b border-slate-200 pb-1.5 font-display text-sm font-bold text-slate-900">
                    Historial de Mantenimientos (Últimos 10)
                </h3>
                <table className="mt-3 w-full text-left text-xs">
                    <thead className="bg-slate-100 text-slate-700">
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
                                <td className="px-2.5 py-2 whitespace-nowrap">{m.fecha_mantenimiento}</td>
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
                            Registro de Fallas Detectadas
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
