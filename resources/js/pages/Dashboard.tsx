import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    Monitor,
    Printer,
    ShieldCheck,
    TrendingUp,
    Users,
    Wrench,
} from 'lucide-react';
import PeruMap from '../components/PeruMap';
import StatusBadge from '../components/StatusBadge';
import AdminLayout from '../layouts/AdminLayout';
import type { Mantenimiento } from '../types';

interface LabelCount {
    label: string;
    total: number;
}

interface Props {
    kpis: {
        total_equipos: number;
        equipos_operativos: number;
        equipos_observacion: number;
        equipos_baja: number;
        total_impresoras: number;
        total_termicas: number;
        total_contabilletes: number;
        total_servicios: number;
        total_agencias: number;
        total_oficinas: number;
        total_mantenimientos: number;
        mantenimientos_preventivos: number;
        mantenimientos_correctivos: number;
        total_incidencias: number;
        incidencias_pendientes: number;
    };
    equipos_por_estado: LabelCount[];
    mantenimientos_por_activo: LabelCount[];
    tendencia: LabelCount[];
    mantenimientos_recientes: Mantenimiento[];
}

const ROLE_SUMMARY = [
    { name: 'Administrador TI', desc: 'Control total de inventario, usuarios y auditoría', badge: 'Full Access' },
    { name: 'Técnico Soporte', desc: 'Mantenimientos, informes e incidencias TI', badge: 'Operativo' },
    { name: 'Auditor / Consulta', desc: 'Solo lectura de reportes y hojas de vida', badge: 'Lectura' },
];

export default function Dashboard({
    kpis,
    equipos_por_estado,
    mantenimientos_por_activo,
    tendencia,
    mantenimientos_recientes,
}: Props) {
    const maxTendencia = Math.max(1, ...tendencia.map((t) => t.total));

    return (
        <AdminLayout title="Panel de Control TI">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Link
                    href="/admin/computadoras"
                    className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md"
                >
                    <div className="flex items-start justify-between">
                        <div>
                            <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                Computadoras
                            </div>
                            <div className="mt-1 font-display text-3xl font-extrabold text-slate-900">
                                {kpis.total_equipos}
                            </div>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 transition group-hover:bg-amber-600 group-hover:text-white">
                            <Monitor className="h-5 w-5" />
                        </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
                        <span className="text-emerald-700">● {kpis.equipos_operativos} Oper.</span>
                        <span className="text-amber-700">● {kpis.equipos_observacion} Obs.</span>
                        <span className="text-rose-700">● {kpis.equipos_baja} Baja</span>
                    </div>
                </Link>

                <Link
                    href="/admin/impresoras"
                    className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md"
                >
                    <div className="flex items-start justify-between">
                        <div>
                            <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                Impresoras & Térmicas
                            </div>
                            <div className="mt-1 font-display text-3xl font-extrabold text-slate-900">
                                {kpis.total_impresoras}
                            </div>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">
                            <Printer className="h-5 w-5" />
                        </span>
                    </div>
                    <div className="mt-3 text-xs text-slate-500">
                        <strong className="text-slate-700">{kpis.total_termicas}</strong> térmicas POS ·{' '}
                        <strong className="text-slate-700">{kpis.total_contabilletes}</strong> contadoras
                    </div>
                </Link>

                <Link
                    href="/admin/mantenimientos"
                    className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-md"
                >
                    <div className="flex items-start justify-between">
                        <div>
                            <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                Mantenimientos
                            </div>
                            <div className="mt-1 font-display text-3xl font-extrabold text-slate-900">
                                {kpis.total_mantenimientos}
                            </div>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700 transition group-hover:bg-sky-600 group-hover:text-white">
                            <Wrench className="h-5 w-5" />
                        </span>
                    </div>
                    <div className="mt-3 flex gap-3 text-xs font-medium">
                        <span className="text-emerald-700">
                            {kpis.mantenimientos_preventivos} Preventivos
                        </span>
                        <span className="text-rose-700">
                            {kpis.mantenimientos_correctivos} Correctivos
                        </span>
                    </div>
                </Link>

                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <div className="flex items-start justify-between">
                        <div>
                            <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                Red & Sedes
                            </div>
                            <div className="mt-1 font-display text-3xl font-extrabold text-slate-900">
                                {kpis.total_agencias}{' '}
                                <span className="text-sm font-medium text-slate-400">Agencias</span>
                            </div>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                            <Building2 className="h-5 w-5" />
                        </span>
                    </div>
                    <div className="mt-3 text-xs text-slate-500">
                        {kpis.total_oficinas} Oficinas · {kpis.total_servicios} Enlaces ·{' '}
                        <Link
                            href="/admin/incidencias"
                            className="font-semibold text-amber-700 hover:underline"
                        >
                            {kpis.incidencias_pendientes} pend.
                        </Link>
                    </div>
                </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                    <PeruMap totalAgencias={kpis.total_agencias} />
                </div>

                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-5">
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-sm font-bold text-slate-800">
                            Tendencia de Mantenimientos
                        </h2>
                        <TrendingUp className="h-4 w-4 text-amber-600" />
                    </div>
                    <div className="mt-5 flex h-56 items-end justify-between gap-2 pt-4">
                        {tendencia.map((item) => {
                            const pct = Math.max(10, Math.round((item.total / maxTendencia) * 100));
                            return (
                                <div
                                    key={item.label}
                                    className="group flex flex-1 flex-col items-center gap-1.5"
                                >
                                    <span className="text-xs font-bold text-slate-700">
                                        {item.total}
                                    </span>
                                    <div
                                        style={{ height: `${pct}%` }}
                                        className="w-full max-w-10 rounded-t-xl bg-linear-to-t from-[#9f3f04] to-[#f4a261] transition-all group-hover:brightness-110"
                                    />
                                    <span className="text-[11px] font-medium text-slate-500">
                                        {item.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <h2 className="font-display text-sm font-bold text-slate-800">
                        Computadoras por Estado
                    </h2>
                    <div className="mt-4 space-y-3">
                        {equipos_por_estado.length === 0 && (
                            <p className="text-xs text-slate-400">Sin registros aún.</p>
                        )}
                        {equipos_por_estado.map((e) => {
                            const pct =
                                kpis.total_equipos > 0
                                    ? Math.round((e.total / kpis.total_equipos) * 100)
                                    : 0;
                            return (
                                <div key={e.label}>
                                    <div className="flex items-center justify-between text-xs">
                                        <StatusBadge status={e.label} />
                                        <span className="font-semibold text-slate-700">
                                            {e.total} ({pct}%)
                                        </span>
                                    </div>
                                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            style={{ width: `${pct}%` }}
                                            className="h-full rounded-full bg-linear-to-r from-[#9f3f04] to-[#f4a261]"
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <h2 className="font-display text-sm font-bold text-slate-800">
                        Mantenimientos por Tipo de Activo
                    </h2>
                    <div className="mt-4 space-y-2.5">
                        {mantenimientos_por_activo.length === 0 && (
                            <p className="text-xs text-slate-400">Sin mantenimientos registrados.</p>
                        )}
                        {mantenimientos_por_activo.map((m) => (
                            <div
                                key={m.label}
                                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs transition hover:bg-slate-100/70"
                            >
                                <span className="font-semibold text-slate-700 capitalize">
                                    {m.label}
                                </span>
                                <span className="rounded-lg bg-white px-2.5 py-1 font-bold text-slate-900 shadow-2xs ring-1 ring-slate-200/60">
                                    {m.total}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>

                <section
                    id="roles-permisos"
                    className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
                >
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-sm font-bold text-slate-800">
                            Roles & Permisos
                        </h2>
                        <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    </div>
                    <div className="mt-4 space-y-2.5">
                        {ROLE_SUMMARY.map((role) => (
                            <div
                                key={role.name}
                                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                                        <Users className="h-3.5 w-3.5 text-amber-600" />
                                        {role.name}
                                    </span>
                                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                                        {role.badge}
                                    </span>
                                </div>
                                <p className="mt-1 text-[11px] text-slate-500">{role.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <section className="mt-6 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                    <h2 className="font-display text-sm font-bold text-slate-800">
                        Mantenimientos Recientes
                    </h2>
                    <Link
                        href="/admin/mantenimientos"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline"
                    >
                        Ver todos
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>

                <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50/80 text-slate-600 uppercase">
                            <tr>
                                <th className="px-3 py-2.5">Fecha</th>
                                <th className="px-3 py-2.5">Activo</th>
                                <th className="px-3 py-2.5">Tipo</th>
                                <th className="px-3 py-2.5">Descripción</th>
                                <th className="px-3 py-2.5">Técnico</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {mantenimientos_recientes.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-3 py-6 text-center text-slate-400"
                                    >
                                        No hay mantenimientos registrados.
                                    </td>
                                </tr>
                            )}
                            {mantenimientos_recientes.map((m) => (
                                <tr key={m.id} className="transition hover:bg-slate-50">
                                    <td className="px-3 py-2.5 font-mono text-[11px] whitespace-nowrap text-slate-600">
                                        {m.fecha_mantenimiento}
                                    </td>
                                    <td className="px-3 py-2.5 font-medium text-slate-900 capitalize">
                                        {m.mantenible_type} #{m.mantenible_id}
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <StatusBadge status={m.tipo_mantenimiento} />
                                    </td>
                                    <td className="max-w-md truncate px-3 py-2.5 text-slate-600">
                                        {m.descripcion_mantenimiento}
                                    </td>
                                    <td className="px-3 py-2.5 text-slate-600">
                                        {m.tecnico?.name ?? '—'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </AdminLayout>
    );
}
