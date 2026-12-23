import { Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    Monitor,
    Printer,
    RefreshCw,
    ShieldCheck,
    TrendingUp,
    Users,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';
import AnimatedNumber from '../components/AnimatedNumber';
import PeruMap, { PERU_REGIONS } from '../components/PeruMap';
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
    };
    equipos_por_estado: LabelCount[];
    mantenimientos_por_activo: LabelCount[];
    tendencia: LabelCount[];
    mantenimientos_recientes: Mantenimiento[];
}

const ROLE_SUMMARY = [
    {
        name: 'Administrador TI',
        desc: 'Control total de inventario y auditoría',
        badge: 'Full Access',
        badgeClass: 'bg-slate-900 text-white',
    },
    {
        name: 'Técnico Soporte',
        desc: 'Mantenimientos e incidencias TI',
        badge: 'Operativo',
        badgeClass: 'bg-emerald-100 text-emerald-700',
    },
    {
        name: 'Auditor / Consulta',
        desc: 'Solo lectura de reportes y hojas de vida',
        badge: 'Lectura',
        badgeClass: 'bg-sky-100 text-sky-700',
    },
];

const ASSET_DOTS: Record<string, string> = {
    equipo: 'bg-orange-500',
    impresora: 'bg-emerald-500',
    contabillete: 'bg-sky-500',
};

const ASSET_CHIPS: Record<string, string> = {
    equipo: 'bg-orange-50 text-orange-700 border-orange-200',
    impresora: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    contabillete: 'bg-sky-50 text-sky-700 border-sky-200',
};

function statusBarGradient(label: string): string {
    const lower = label.toLowerCase();
    if (lower.includes('observacion') || lower.includes('mantenimiento')) {
        return 'from-amber-500 to-yellow-400';
    }
    if (lower.includes('fuera')) {
        return 'from-rose-500 to-rose-400';
    }
    if (lower.includes('baja')) {
        return 'from-orange-600 to-orange-400';
    }
    return 'from-emerald-500 to-emerald-400';
}

function buildSparkPath(values: number[]): { line: string; area: string } {
    const width = 200;
    const height = 30;
    const safe = values.length >= 2 ? values : [0, ...values, 1];
    const max = Math.max(1, ...safe);
    const points = safe.map((v, i) => {
        const x = (i / (safe.length - 1)) * width;
        const y = height - 4 - (v / max) * (height - 8);
        return `${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    const line = `M${points.join(' L')}`;
    const area = `${line} L${width} 32 L0 32 Z`;
    return { line, area };
}

export default function Dashboard({
    kpis,
    equipos_por_estado,
    mantenimientos_por_activo,
    tendencia,
    mantenimientos_recientes,
}: Props) {
    const [selectedRegion, setSelectedRegion] = useState<string>('apurimac');
    const [refreshKey, setRefreshKey] = useState(0);
    const [refreshing, setRefreshing] = useState(false);

    const maxTendencia = Math.max(1, ...tendencia.map((t) => t.total));
    const trendValues = tendencia.map((t) => t.total);
    const maintSpark = buildSparkPath(trendValues);

    const opPct = kpis.total_equipos > 0 ? Math.round((kpis.equipos_operativos / kpis.total_equipos) * 100) : 0;
    const obsPct = kpis.total_equipos > 0 ? Math.round((kpis.equipos_observacion / kpis.total_equipos) * 100) : 0;
    const bajaPct = Math.max(0, 100 - opPct - obsPct);

    const handleRefresh = () => {
        setRefreshing(true);
        setRefreshKey((k) => k + 1);
        router.reload({
            only: ['kpis', 'equipos_por_estado', 'mantenimientos_por_activo', 'tendencia', 'mantenimientos_recientes'],
            onFinish: () => setRefreshing(false),
        });
    };

    return (
        <AdminLayout
            title="Panel de Control TI"
            subtitle="Monitoreo en tiempo real de activos y sedes regionales"
            actions={
                <>
                    <span className="live-badge relative inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/85 px-3 py-2 text-xs font-semibold text-emerald-700 backdrop-blur-xs">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        En línea
                    </span>

                    <select
                        value={selectedRegion}
                        onChange={(e) => setSelectedRegion(e.target.value)}
                        aria-label="Seleccionar región en el mapa"
                        className="glass-static cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-orange-300/70"
                    >
                        {PERU_REGIONS.map((region) => (
                            <option key={region.id} value={region.id}>
                                {region.name} ({region.sedes})
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={refreshing}
                        title="Actualizar métricas"
                        aria-label="Actualizar métricas"
                        className="theme-btn inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-white shadow-sm disabled:opacity-70"
                    >
                        <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                        <span className="hidden sm:inline">Actualizar</span>
                    </button>
                </>
            }
        >
            {/* KPI Grid */}
            <section className="mb-7 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
                <Link href="/computadoras" className="glass animate-slide-up stagger-1 block rounded-2xl p-5">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                                Computadoras
                            </p>
                            <h2 className="kpi-number mt-1 text-4xl font-extrabold">
                                <AnimatedNumber value={kpis.total_equipos} trigger={refreshKey} />
                            </h2>
                        </div>
                        <span className="rounded-2xl bg-gradient-to-br from-amber-400/20 to-orange-500/10 p-3 text-orange-600 shadow-inner">
                            <Monitor className="h-5 w-5" />
                        </span>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium">
                        <span className="text-emerald-600">● {kpis.equipos_operativos} Oper.</span>
                        <span className="text-amber-600">● {kpis.equipos_observacion} Obs.</span>
                        <span className="text-rose-600">● {kpis.equipos_baja} Baja</span>
                    </div>
                    <svg className="mt-3 h-8 w-full" viewBox="0 0 200 32" preserveAspectRatio="none" aria-hidden="true">
                        <defs>
                            <linearGradient id="sparkPc" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#f97316" stopOpacity="0.35" />
                                <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
                            </linearGradient>
                        </defs>
                        <path
                            d="M0 26 L25 22 L50 24 L75 18 L100 20 L125 12 L150 14 L175 8 L200 6 L200 32 L0 32 Z"
                            fill="url(#sparkPc)"
                        />
                        <path
                            d="M0 26 L25 22 L50 24 L75 18 L100 20 L125 12 L150 14 L175 8 L200 6"
                            fill="none"
                            stroke="#f97316"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </Link>

                <Link href="/impresoras" className="glass animate-slide-up stagger-2 block rounded-2xl p-5">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                                Impresoras & Térmicas
                            </p>
                            <h2 className="kpi-number mt-1 text-4xl font-extrabold">
                                <AnimatedNumber value={kpis.total_impresoras} trigger={refreshKey} />
                            </h2>
                        </div>
                        <span className="rounded-2xl bg-gradient-to-br from-emerald-400/20 to-emerald-500/10 p-3 text-emerald-600 shadow-inner">
                            <Printer className="h-5 w-5" />
                        </span>
                    </div>
                    <p className="mt-4 text-xs text-slate-600">
                        <strong className="text-slate-800">{kpis.total_termicas}</strong> térmicas POS ·{' '}
                        <strong className="text-slate-800">{kpis.total_contabilletes}</strong> contadoras
                    </p>
                    <svg className="mt-3 h-8 w-full" viewBox="0 0 200 32" preserveAspectRatio="none" aria-hidden="true">
                        <defs>
                            <linearGradient id="sparkImp" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                            </linearGradient>
                        </defs>
                        <path
                            d="M0 24 L30 20 L60 22 L90 16 L120 18 L150 10 L180 12 L200 8 L200 32 L0 32 Z"
                            fill="url(#sparkImp)"
                        />
                        <path
                            d="M0 24 L30 20 L60 22 L90 16 L120 18 L150 10 L180 12 L200 8"
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </Link>

                <Link href="/mantenimientos" className="glass animate-slide-up stagger-3 block rounded-2xl p-5">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                                Mantenimientos
                            </p>
                            <h2 className="kpi-number mt-1 text-4xl font-extrabold">
                                <AnimatedNumber value={kpis.total_mantenimientos} trigger={refreshKey} />
                            </h2>
                        </div>
                        <span className="rounded-2xl bg-gradient-to-br from-sky-400/20 to-sky-500/10 p-3 text-sky-600 shadow-inner">
                            <Wrench className="h-5 w-5" />
                        </span>
                    </div>
                    <div className="mt-4 flex items-center gap-3 text-xs font-medium">
                        <span className="text-emerald-600">{kpis.mantenimientos_preventivos} Preventivos</span>
                        <span className="text-rose-600">{kpis.mantenimientos_correctivos} Correctivos</span>
                    </div>
                    <svg className="mt-3 h-8 w-full" viewBox="0 0 200 32" preserveAspectRatio="none" aria-hidden="true">
                        <defs>
                            <linearGradient id="sparkMant" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.35" />
                                <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
                            </linearGradient>
                        </defs>
                        <path d={maintSpark.area} fill="url(#sparkMant)" />
                        <path
                            d={maintSpark.line}
                            fill="none"
                            stroke="#0ea5e9"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </Link>

                <div className="glass animate-slide-up stagger-4 rounded-2xl p-5">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Red & Sedes</p>
                            <div className="mt-1 flex items-baseline gap-2">
                                <h2 className="kpi-number text-4xl font-extrabold">
                                    <AnimatedNumber value={kpis.total_agencias} trigger={refreshKey} />
                                </h2>
                                <span className="text-sm font-medium text-slate-500">Agencias</span>
                            </div>
                        </div>
                        <span className="rounded-2xl bg-gradient-to-br from-slate-400/20 to-slate-600/10 p-3 text-slate-700 shadow-inner">
                            <Building2 className="h-5 w-5" />
                        </span>
                    </div>
                    <p className="mt-4 text-xs text-slate-600">
                        {kpis.total_oficinas} Oficinas · {kpis.total_servicios} Enlaces
                    </p>
                    <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-slate-200/70">
                        <div className="bar-anim bg-emerald-500" style={{ width: `${opPct}%` }} />
                        <div className="bar-anim bg-amber-500" style={{ width: `${obsPct}%` }} />
                        <div className="bar-anim bg-rose-500" style={{ width: `${bajaPct}%` }} />
                    </div>
                </div>
            </section>

            {/* Middle Section: Map + Trend */}
            <section className="mb-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="animate-slide-up stagger-3 lg:col-span-7">
                    <PeruMap
                        totalAgencias={kpis.total_agencias}
                        selectedId={selectedRegion}
                        onSelect={setSelectedRegion}
                    />
                </div>

                <div className="glass animate-slide-up stagger-4 flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Tendencia de Mantenimientos</h2>
                            <p className="text-xs text-slate-500">Últimos 6 meses registrados</p>
                        </div>
                        <span className="rounded-xl bg-orange-100 p-2 text-orange-600">
                            <TrendingUp className="h-4 w-4" />
                        </span>
                    </div>

                    <div className="flex h-48 items-end justify-between gap-2 px-1 pt-6">
                        {tendencia.map((item, idx) => {
                            const pct = item.total > 0 ? Math.max(8, Math.round((item.total / maxTendencia) * 100)) : 2;
                            return (
                                <div
                                    key={`${item.label}-${refreshKey}`}
                                    className="group flex flex-1 flex-col items-center gap-1.5"
                                >
                                    <span className="text-xs font-bold text-slate-800">{item.total}</span>
                                    <div className="relative flex h-32 w-full items-end overflow-hidden rounded-t-lg bg-orange-500/12">
                                        <div
                                            style={{
                                                height: `${pct}%`,
                                                animationDelay: `${idx * 70 + 120}ms`,
                                            }}
                                            className="animate-bar-grow theme-bar w-full rounded-t-lg transition-all duration-300 group-hover:brightness-110"
                                        />
                                    </div>
                                    <span className="text-[10px] font-medium whitespace-nowrap text-slate-500">
                                        {item.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Bottom 3 Columns */}
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <article className="glass animate-slide-up stagger-4 rounded-2xl p-6">
                    <h2 className="mb-5 text-lg font-bold text-slate-900">Computadoras por Estado</h2>
                    <div className="space-y-4 text-sm">
                        {equipos_por_estado.length === 0 && (
                            <p className="text-xs text-slate-400">Sin registros aún.</p>
                        )}
                        {equipos_por_estado.map((e) => {
                            const pct = kpis.total_equipos > 0 ? Math.round((e.total / kpis.total_equipos) * 100) : 0;
                            return (
                                <div key={`${e.label}-${refreshKey}`}>
                                    <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                                        <StatusBadge status={e.label} />
                                        <span className="font-bold text-slate-800">
                                            {e.total} ({pct}%)
                                        </span>
                                    </div>
                                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                                        <div
                                            style={{ width: `${pct}%` }}
                                            className={`bar-anim h-full rounded-full bg-gradient-to-r ${statusBarGradient(e.label)}`}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </article>

                <article className="glass animate-slide-up stagger-5 rounded-2xl p-6">
                    <h2 className="mb-5 text-lg font-bold text-slate-900">Mantenimientos por Tipo de Activo</h2>
                    <div className="space-y-3">
                        {mantenimientos_por_activo.length === 0 && (
                            <p className="text-xs text-slate-400">Sin mantenimientos registrados.</p>
                        )}
                        {mantenimientos_por_activo.map((m) => {
                            const key = m.label.toLowerCase();
                            const dot = ASSET_DOTS[key] ?? 'bg-slate-500';
                            const chip = ASSET_CHIPS[key] ?? 'bg-slate-100 text-slate-700 border-slate-200';
                            return (
                                <div
                                    key={m.label}
                                    className="flex items-center justify-between rounded-xl border border-white bg-white/75 p-3.5 text-sm shadow-xs transition hover:shadow-md"
                                >
                                    <span className="flex items-center gap-2.5 font-medium text-slate-700 capitalize">
                                        <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
                                        {m.label}
                                    </span>
                                    <span className={`rounded-lg border px-3 py-1 text-xs font-bold ${chip}`}>
                                        {m.total}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </article>

                <article id="roles-permisos" className="glass animate-slide-up stagger-6 rounded-2xl p-6">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-slate-900">Roles & Permisos</h2>
                        <Link
                            href="/roles"
                            className="theme-icon-active inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                        >
                            <ShieldCheck className="h-4 w-4" />
                            Gestionar
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {ROLE_SUMMARY.map((role) => (
                            <div
                                key={role.name}
                                className="flex items-center justify-between gap-2 rounded-xl border border-white bg-white/75 p-3.5 shadow-xs transition hover:shadow-md"
                            >
                                <div>
                                    <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                                        <Users className="theme-icon-active h-3.5 w-3.5" />
                                        {role.name}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">{role.desc}</p>
                                </div>
                                <span
                                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${role.badgeClass}`}
                                >
                                    {role.badge}
                                </span>
                            </div>
                        ))}
                    </div>
                </article>
            </section>

            {/* Recent Maintenance Table */}
            <section className="glass animate-slide-up stagger-6 mt-6 rounded-2xl p-6">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900">Mantenimientos Recientes</h2>
                    <Link
                        href="/mantenimientos"
                        className="theme-icon-active inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                    >
                        Ver todos
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200/80 bg-white/60 text-slate-600 uppercase">
                            <tr>
                                <th className="px-3 py-2.5">Fecha</th>
                                <th className="px-3 py-2.5">Activo</th>
                                <th className="px-3 py-2.5">Tipo</th>
                                <th className="px-3 py-2.5">Descripción</th>
                                <th className="px-3 py-2.5">Técnico</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/60">
                            {mantenimientos_recientes.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                                        No hay mantenimientos registrados.
                                    </td>
                                </tr>
                            )}
                            {mantenimientos_recientes.map((m) => (
                                <tr key={m.id} className="transition hover:bg-white/70">
                                    <td className="px-3 py-2.5 font-mono text-[11px] whitespace-nowrap text-slate-600">
                                        {m.fecha_mantenimiento}
                                    </td>
                                    <td className="px-3 py-2.5 font-semibold text-slate-900 capitalize">
                                        {m.mantenible_type} #{m.mantenible_id}
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <StatusBadge status={m.tipo_mantenimiento} />
                                    </td>
                                    <td className="max-w-md truncate px-3 py-2.5 text-slate-600">
                                        {m.descripcion_mantenimiento}
                                    </td>
                                    <td className="px-3 py-2.5 text-slate-600">{m.tecnico?.name ?? '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </AdminLayout>
    );
}
