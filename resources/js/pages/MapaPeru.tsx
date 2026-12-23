import { Link } from '@inertiajs/react';
import { Banknote, Building2, Globe, Layers, MapPin, Maximize2, Monitor, Printer, ZoomIn, ZoomOut } from 'lucide-react';
import { useMemo, useState } from 'react';
import AnimatedNumber from '../components/AnimatedNumber';
import SearchableSelect from '../components/SearchableSelect';
import { PERU_DEPARTMENTS, PERU_MAP_VIEWBOX, type PeruDepartment } from '../data/peruDepartments';
import AdminLayout from '../layouts/AdminLayout';

interface AgenciaStat {
    id: number;
    codigo_agencia: string;
    nombre_agencia: string;
    oficinas: number;
    computadoras: number;
    impresoras: number;
    contabilletes: number;
    servicios: number;
}

interface DepartmentStat {
    department_id: string;
    agencias_count: number;
    oficinas: number;
    computadoras: number;
    operativas: number;
    observacion: number;
    baja: number;
    impresoras: number;
    contabilletes: number;
    servicios: number;
    agencias: AgenciaStat[];
}

interface Props {
    departments: DepartmentStat[];
    totals: {
        departamentos_activos: number;
        agencias: number;
        oficinas: number;
        computadoras: number;
        impresoras: number;
        contabilletes: number;
        servicios: number;
    };
}

function fillForDepartment(stat: DepartmentStat | undefined, isSelected: boolean, isHovered: boolean): string {
    if (isSelected) return '#ea580c';
    if (isHovered && stat) return '#f97316';
    if (isHovered) return '#94a3b8';
    if (!stat) return 'rgba(203, 213, 225, 0.55)';
    if (stat.agencias_count >= 10) return '#c2410c';
    if (stat.agencias_count >= 4) return '#f97316';
    if (stat.agencias_count >= 2) return '#fb923c';
    return '#fdba74';
}

export default function MapaPeru({ departments, totals }: Props) {
    const statsMap = useMemo(() => {
        const map = new Map<string, DepartmentStat>();
        for (const d of departments) {
            map.set(d.department_id, d);
        }
        return map;
    }, [departments]);

    const sortedActive = useMemo(
        () => [...departments].sort((a, b) => b.agencias_count - a.agencias_count),
        [departments],
    );

    const [selectedId, setSelectedId] = useState<string>(sortedActive[0]?.department_id ?? 'apurimac');
    const [hovered, setHovered] = useState<PeruDepartment | null>(null);
    const [zoom, setZoom] = useState<number>(1);

    const selectedDept = useMemo(
        () => PERU_DEPARTMENTS.find((d) => d.id === selectedId) ?? PERU_DEPARTMENTS[0],
        [selectedId],
    );
    const selectedStat = statsMap.get(selectedId);

    const deptOptions = useMemo(
        () =>
            PERU_DEPARTMENTS.map((d) => {
                const stat = statsMap.get(d.id);
                return {
                    value: d.id,
                    label: d.name,
                    sublabel: stat
                        ? `${stat.agencias_count} agencias · ${stat.computadoras} PC`
                        : `Capital: ${d.capital}`,
                    keywords: `${d.capital} ${d.ubigeo}`,
                };
            }),
        [statsMap],
    );

    const opPct =
        selectedStat && selectedStat.computadoras > 0
            ? Math.round((selectedStat.operativas / selectedStat.computadoras) * 100)
            : 0;
    const obsPct =
        selectedStat && selectedStat.computadoras > 0
            ? Math.round((selectedStat.observacion / selectedStat.computadoras) * 100)
            : 0;
    const bajaPct = selectedStat && selectedStat.computadoras > 0 ? Math.max(0, 100 - opPct - obsPct) : 0;

    return (
        <AdminLayout
            title="Mapa del Perú · Cobertura Regional"
            subtitle="Distribución departamental real de agencias, oficinas y activos TI"
            actions={
                <SearchableSelect
                    value={selectedId}
                    onChange={(val) => {
                        if (val) setSelectedId(val);
                    }}
                    options={deptOptions}
                    allLabel={null}
                    placeholder="Buscar departamento..."
                    searchPlaceholder="Ej: Apurímac, Cusco, Lima..."
                    ariaLabel="Buscar departamento"
                    className="w-56 sm:w-64"
                />
            }
        >
            {/* Resumen Nacional */}
            <section className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="glass animate-slide-up stagger-1 rounded-2xl p-4">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                            Departamentos
                        </span>
                        <MapPin className="h-4 w-4 text-orange-600" />
                    </div>
                    <div className="kpi-number mt-1 text-3xl font-extrabold">
                        <AnimatedNumber value={totals.departamentos_activos} />
                        <span className="ml-1 text-sm font-semibold text-slate-400">/ 25</span>
                    </div>
                </div>
                <div className="glass animate-slide-up stagger-2 rounded-2xl p-4">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Agencias</span>
                        <Building2 className="h-4 w-4 text-emerald-600" />
                    </div>
                    <div className="kpi-number mt-1 text-3xl font-extrabold">
                        <AnimatedNumber value={totals.agencias} />
                    </div>
                </div>
                <div className="glass animate-slide-up stagger-3 rounded-2xl p-4">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                            Computadoras
                        </span>
                        <Monitor className="h-4 w-4 text-sky-600" />
                    </div>
                    <div className="kpi-number mt-1 text-3xl font-extrabold">
                        <AnimatedNumber value={totals.computadoras} />
                    </div>
                </div>
                <div className="glass animate-slide-up stagger-4 rounded-2xl p-4">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                            Impresoras / Enlaces
                        </span>
                        <Printer className="h-4 w-4 text-amber-600" />
                    </div>
                    <div className="kpi-number mt-1 text-3xl font-extrabold">
                        <AnimatedNumber value={totals.impresoras} />
                        <span className="ml-1.5 text-sm font-semibold text-slate-400">· {totals.servicios} red</span>
                    </div>
                </div>
            </section>

            {/* Mapa Real + Panel de Detalles */}
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="glass-static animate-slide-up stagger-2 relative overflow-hidden rounded-3xl p-5 lg:col-span-7">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 ring-1 ring-slate-200/70">
                                <span className="h-2.5 w-2.5 rounded-sm bg-orange-700" /> 10+ agencias
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 ring-1 ring-slate-200/70">
                                <span className="h-2.5 w-2.5 rounded-sm bg-orange-500" /> 4–9
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 ring-1 ring-slate-200/70">
                                <span className="h-2.5 w-2.5 rounded-sm bg-orange-300" /> 1–3
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 ring-1 ring-slate-200/70">
                                <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" /> Sin sede
                            </span>
                        </div>

                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                                title="Alejar"
                                aria-label="Alejar"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white/85 text-slate-700 transition hover:bg-white"
                            >
                                <ZoomOut className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setZoom(1)}
                                title="Restablecer zoom"
                                aria-label="Restablecer zoom"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white/85 text-slate-700 transition hover:bg-white"
                            >
                                <Maximize2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
                                title="Acercar"
                                aria-label="Acercar"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white/85 text-slate-700 transition hover:bg-white"
                            >
                                <ZoomIn className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    <div className="relative flex h-[540px] items-center justify-center overflow-auto rounded-2xl border border-white/80 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 p-3 shadow-inner">
                        {hovered && (
                            <div className="animate-fade-in pointer-events-none absolute top-3 left-3 z-20 rounded-xl border border-white/20 bg-slate-900/90 px-3 py-2 text-xs text-white shadow-xl backdrop-blur-md">
                                <div className="font-bold">{hovered.name}</div>
                                <div className="text-[10px] text-slate-300">
                                    Capital: {hovered.capital} · Ubigeo {hovered.ubigeo}
                                </div>
                                {statsMap.get(hovered.id) ? (
                                    <div className="mt-1 font-semibold text-orange-300">
                                        {statsMap.get(hovered.id)?.agencias_count} agencias ·{' '}
                                        {statsMap.get(hovered.id)?.computadoras} PC
                                    </div>
                                ) : (
                                    <div className="mt-1 text-[10px] text-slate-400">Sin agencias registradas</div>
                                )}
                            </div>
                        )}

                        <svg
                            viewBox={PERU_MAP_VIEWBOX}
                            style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
                            className="h-full max-h-[510px] w-auto transition-transform duration-300 ease-out"
                            role="img"
                            aria-label="Mapa departamental interactivo del Perú"
                        >
                            {PERU_DEPARTMENTS.map((dept) => {
                                const stat = statsMap.get(dept.id);
                                const isSelected = dept.id === selectedId;
                                const isHovered = hovered?.id === dept.id;
                                return (
                                    <path
                                        key={dept.id}
                                        d={dept.path}
                                        fill={fillForDepartment(stat, isSelected, isHovered)}
                                        stroke={isSelected ? '#ffffff' : 'rgba(15,23,42,0.55)'}
                                        strokeWidth={isSelected ? '2.2' : '0.9'}
                                        strokeLinejoin="round"
                                        onMouseEnter={() => setHovered(dept)}
                                        onMouseLeave={() => setHovered(null)}
                                        onClick={() => setSelectedId(dept.id)}
                                        className="cursor-pointer transition-colors duration-200"
                                    />
                                );
                            })}

                            {/* Marcadores en departamentos con cobertura */}
                            {PERU_DEPARTMENTS.map((dept) => {
                                const stat = statsMap.get(dept.id);
                                if (!stat) return null;
                                const isSelected = dept.id === selectedId;
                                return (
                                    <g
                                        key={`marker-${dept.id}`}
                                        onClick={() => setSelectedId(dept.id)}
                                        onMouseEnter={() => setHovered(dept)}
                                        onMouseLeave={() => setHovered(null)}
                                        className="cursor-pointer"
                                    >
                                        {isSelected && (
                                            <circle
                                                cx={dept.cx}
                                                cy={dept.cy}
                                                r="16"
                                                fill="#fb923c"
                                                className="animate-pulse-ring"
                                            />
                                        )}
                                        <circle
                                            cx={dept.cx}
                                            cy={dept.cy}
                                            r={isSelected ? '11' : '8.5'}
                                            fill={isSelected ? '#0f172a' : '#ffffff'}
                                            stroke={isSelected ? '#fb923c' : '#9a3412'}
                                            strokeWidth={isSelected ? '2.2' : '1.4'}
                                        />
                                        <text
                                            x={dept.cx}
                                            y={dept.cy + 3.5}
                                            textAnchor="middle"
                                            fontSize={isSelected ? '10' : '8.5'}
                                            fontWeight="800"
                                            fill={isSelected ? '#ffffff' : '#0f172a'}
                                            className="pointer-events-none select-none"
                                        >
                                            {stat.agencias_count}
                                        </text>
                                    </g>
                                );
                            })}
                        </svg>
                    </div>
                </div>

                {/* Panel de detalles del departamento */}
                <aside className="glass-static animate-slide-up stagger-3 flex flex-col gap-4 rounded-3xl p-5 lg:col-span-5">
                    <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 pb-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                                    UBIGEO {selectedDept.ubigeo}
                                </span>
                                {selectedStat ? (
                                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                                        ● Con cobertura
                                    </span>
                                ) : (
                                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                                        Sin agencias
                                    </span>
                                )}
                            </div>
                            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
                                {selectedDept.name}
                            </h2>
                            <p className="text-xs font-medium text-slate-500">Capital: {selectedDept.capital}</p>
                        </div>
                        <span
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
                            style={{ background: 'var(--theme-btn)' }}
                        >
                            <MapPin className="h-5 w-5" />
                        </span>
                    </div>

                    {!selectedStat ? (
                        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/50 p-8 text-center">
                            <MapPin className="mb-2 h-8 w-8 text-slate-300" />
                            <p className="text-sm font-semibold text-slate-700">
                                Sin presencia registrada en {selectedDept.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Selecciona un departamento resaltado en naranja para inspeccionar sus agencias y
                                activos.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-3 gap-2.5 text-center">
                                <div className="rounded-xl border border-white bg-white/75 p-2.5 shadow-2xs">
                                    <Building2 className="mx-auto h-4 w-4 text-orange-600" />
                                    <div className="mt-1 text-lg font-extrabold text-slate-900">
                                        {selectedStat.agencias_count}
                                    </div>
                                    <div className="text-[10px] font-semibold text-slate-500">Agencias</div>
                                </div>
                                <div className="rounded-xl border border-white bg-white/75 p-2.5 shadow-2xs">
                                    <Layers className="mx-auto h-4 w-4 text-slate-600" />
                                    <div className="mt-1 text-lg font-extrabold text-slate-900">
                                        {selectedStat.oficinas}
                                    </div>
                                    <div className="text-[10px] font-semibold text-slate-500">Oficinas</div>
                                </div>
                                <div className="rounded-xl border border-white bg-white/75 p-2.5 shadow-2xs">
                                    <Monitor className="mx-auto h-4 w-4 text-sky-600" />
                                    <div className="mt-1 text-lg font-extrabold text-slate-900">
                                        {selectedStat.computadoras}
                                    </div>
                                    <div className="text-[10px] font-semibold text-slate-500">Computadoras</div>
                                </div>
                                <div className="rounded-xl border border-white bg-white/75 p-2.5 shadow-2xs">
                                    <Printer className="mx-auto h-4 w-4 text-emerald-600" />
                                    <div className="mt-1 text-lg font-extrabold text-slate-900">
                                        {selectedStat.impresoras}
                                    </div>
                                    <div className="text-[10px] font-semibold text-slate-500">Impresoras</div>
                                </div>
                                <div className="rounded-xl border border-white bg-white/75 p-2.5 shadow-2xs">
                                    <Banknote className="mx-auto h-4 w-4 text-amber-600" />
                                    <div className="mt-1 text-lg font-extrabold text-slate-900">
                                        {selectedStat.contabilletes}
                                    </div>
                                    <div className="text-[10px] font-semibold text-slate-500">Contadoras</div>
                                </div>
                                <div className="rounded-xl border border-white bg-white/75 p-2.5 shadow-2xs">
                                    <Globe className="mx-auto h-4 w-4 text-indigo-600" />
                                    <div className="mt-1 text-lg font-extrabold text-slate-900">
                                        {selectedStat.servicios}
                                    </div>
                                    <div className="text-[10px] font-semibold text-slate-500">Enlaces</div>
                                </div>
                            </div>

                            {/* Salud operativa de PCs */}
                            <div className="rounded-2xl border border-white bg-white/65 p-3">
                                <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-600">
                                    <span>Estado de computadoras</span>
                                    <span className="text-emerald-700">{opPct}% operativas</span>
                                </div>
                                <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-200/70">
                                    <div className="bar-anim bg-emerald-500" style={{ width: `${opPct}%` }} />
                                    <div className="bar-anim bg-amber-500" style={{ width: `${obsPct}%` }} />
                                    <div className="bar-anim bg-rose-500" style={{ width: `${bajaPct}%` }} />
                                </div>
                            </div>

                            {/* Lista de agencias */}
                            <div className="min-h-0 flex-1">
                                <div className="mb-2 flex items-center justify-between">
                                    <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                                        Agencias en {selectedDept.name}
                                    </h3>
                                    <span className="text-[11px] font-semibold text-slate-500">
                                        {selectedStat.agencias.length} sedes
                                    </span>
                                </div>
                                <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                                    {selectedStat.agencias.map((ag) => (
                                        <div
                                            key={ag.id}
                                            className="flex items-center justify-between gap-2 rounded-xl border border-white/90 bg-white/75 px-3 py-2 text-xs shadow-2xs transition hover:bg-white"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="rounded bg-orange-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-orange-700 ring-1 ring-orange-200/70">
                                                        {ag.codigo_agencia}
                                                    </span>
                                                    <span className="truncate font-semibold text-slate-800">
                                                        {ag.nombre_agencia}
                                                    </span>
                                                </div>
                                                <div className="mt-0.5 text-[10px] text-slate-500">
                                                    {ag.oficinas} of. · {ag.computadoras} PC · {ag.impresoras} imp. ·{' '}
                                                    {ag.contabilletes} cont.
                                                </div>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-1">
                                                <Link
                                                    href={`/computadoras?agencia_id=${ag.id}`}
                                                    title="Ver computadoras de esta agencia"
                                                    aria-label="Ver computadoras"
                                                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-orange-300 hover:text-orange-600"
                                                >
                                                    <Monitor className="h-3.5 w-3.5" />
                                                </Link>
                                                <Link
                                                    href={`/impresoras?agencia_id=${ag.id}`}
                                                    title="Ver impresoras de esta agencia"
                                                    aria-label="Ver impresoras"
                                                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600"
                                                >
                                                    <Printer className="h-3.5 w-3.5" />
                                                </Link>
                                                <Link
                                                    href={`/servicios-internet?agencia_id=${ag.id}`}
                                                    title="Ver enlaces de esta agencia"
                                                    aria-label="Ver enlaces"
                                                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-sky-300 hover:text-sky-600"
                                                >
                                                    <Globe className="h-3.5 w-3.5" />
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </aside>
            </section>

            {/* Departamentos con presencia */}
            <section className="glass-static animate-slide-up stagger-4 mt-6 rounded-2xl p-4">
                <h3 className="mb-3 text-xs font-bold tracking-wider text-slate-500 uppercase">
                    Departamentos con agencias activas
                </h3>
                <div className="flex flex-wrap gap-2">
                    {sortedActive.map((stat) => {
                        const info = PERU_DEPARTMENTS.find((d) => d.id === stat.department_id);
                        const active = stat.department_id === selectedId;
                        return (
                            <button
                                key={stat.department_id}
                                type="button"
                                onClick={() => setSelectedId(stat.department_id)}
                                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                                    active
                                        ? 'branch-active text-slate-900'
                                        : 'border-white bg-white/75 text-slate-700 hover:bg-white'
                                }`}
                            >
                                <MapPin className={`h-3.5 w-3.5 ${active ? 'text-orange-600' : 'text-slate-400'}`} />
                                <span>{info?.name ?? stat.department_id}</span>
                                <span
                                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                        active ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-600'
                                    }`}
                                >
                                    {stat.agencias_count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </section>
        </AdminLayout>
    );
}
