import { Link } from '@inertiajs/react';
import { Maximize2, MapPin } from 'lucide-react';
import { PERU_DEPARTMENTS, PERU_MAP_VIEWBOX } from '../data/peruDepartments';

export interface RegionNode {
    id: string;
    name: string;
    sedes: number;
    color: string;
}

export const PERU_REGIONS: RegionNode[] = [
    { id: 'apurimac', name: 'Apurímac (Matriz)', sedes: 14, color: '#c2410c' },
    { id: 'cusco', name: 'Cusco', sedes: 4, color: '#1e293b' },
    { id: 'lima', name: 'Lima', sedes: 4, color: '#10b981' },
    { id: 'ayacucho', name: 'Ayacucho', sedes: 2, color: '#eab308' },
    { id: 'huancavelica', name: 'Huancavelica', sedes: 2, color: '#8b5cf6' },
    { id: 'junin', name: 'Junín (Huancayo)', sedes: 2, color: '#f97316' },
    { id: 'puno', name: 'Puno (Ayaviri)', sedes: 1, color: '#0ea5e9' },
    { id: 'arequipa', name: 'Arequipa', sedes: 1, color: '#ec4899' },
];

const REGION_COLOR_MAP = new Map(PERU_REGIONS.map((r) => [r.id, r.color]));

interface PeruMapProps {
    totalAgencias: number;
    selectedId: string;
    onSelect: (id: string) => void;
}

export default function PeruMap({ totalAgencias, selectedId, onSelect }: PeruMapProps) {
    const active = PERU_REGIONS.find((r) => r.id === selectedId) ?? PERU_REGIONS[0];

    return (
        <section id="mapa-peru" className="glass h-full rounded-2xl p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Mapa Real del Perú · Sedes</h2>
                    <p className="text-xs text-slate-500">25 departamentos · {totalAgencias} agencias registradas</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-gradient-to-r from-orange-100 to-orange-50 px-3 py-1 text-xs font-semibold text-orange-800 shadow-xs">
                        <MapPin className="h-3.5 w-3.5 text-orange-600" />
                        {active.name}
                    </span>
                    <Link
                        href="/mapa-peru"
                        title="Abrir mapa completo interactivo"
                        aria-label="Abrir mapa completo interactivo"
                        className="theme-btn inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-xs"
                    >
                        <Maximize2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Ver completo</span>
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
                <Link
                    href="/mapa-peru"
                    title="Clic para abrir mapa completo con detalles por departamento"
                    className="group relative flex h-64 items-center justify-center rounded-2xl border border-white bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 p-3 shadow-inner sm:col-span-6"
                >
                    <svg
                        viewBox={PERU_MAP_VIEWBOX}
                        className="h-58 w-auto drop-shadow-md transition-transform duration-300 group-hover:scale-105"
                        role="img"
                        aria-label="Mapa real del Perú por departamentos"
                    >
                        {PERU_DEPARTMENTS.map((dept) => {
                            const color = REGION_COLOR_MAP.get(dept.id);
                            const isSelected = dept.id === active.id;
                            return (
                                <path
                                    key={dept.id}
                                    d={dept.path}
                                    fill={isSelected ? '#ea580c' : color ? color : 'rgba(148,163,184,0.32)'}
                                    fillOpacity={isSelected ? 1 : color ? 0.72 : 1}
                                    stroke={isSelected ? '#ffffff' : 'rgba(15,23,42,0.55)'}
                                    strokeWidth={isSelected ? '2.2' : '0.9'}
                                    strokeLinejoin="round"
                                    onMouseEnter={(e) => {
                                        e.stopPropagation();
                                        if (color) onSelect(dept.id);
                                    }}
                                />
                            );
                        })}
                        {PERU_DEPARTMENTS.filter((d) => REGION_COLOR_MAP.has(d.id)).map((dept) => {
                            const isSelected = dept.id === active.id;
                            if (!isSelected) return null;
                            return (
                                <circle
                                    key={`pulse-${dept.id}`}
                                    cx={dept.cx}
                                    cy={dept.cy}
                                    r="14"
                                    fill="#fb923c"
                                    className="animate-pulse-ring"
                                />
                            );
                        })}
                    </svg>
                </Link>

                <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1 text-xs sm:col-span-6">
                    {PERU_REGIONS.map((region) => {
                        const isSelected = active.id === region.id;
                        return (
                            <button
                                key={region.id}
                                type="button"
                                onClick={() => onSelect(region.id)}
                                className={`flex w-full items-center justify-between rounded-xl border px-3 py-1.5 text-left transition ${
                                    isSelected
                                        ? 'branch-active font-semibold text-slate-900'
                                        : 'border-transparent hover:bg-white/80'
                                }`}
                            >
                                <span className="flex items-center gap-2">
                                    <span
                                        className="h-2.5 w-2.5 rounded-full shadow-xs"
                                        style={{ backgroundColor: region.color }}
                                    />
                                    <span>{region.name}</span>
                                </span>
                                <span
                                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                        isSelected
                                            ? 'bg-orange-600 text-white shadow-xs'
                                            : 'bg-slate-100 text-slate-700'
                                    }`}
                                >
                                    {region.sedes}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
