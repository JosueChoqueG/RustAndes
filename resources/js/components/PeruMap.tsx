import { MapPin } from 'lucide-react';
import { useState } from 'react';

interface RegionNode {
    id: string;
    name: string;
    x: number;
    y: number;
    sedes: number;
    color: string;
}

const PERU_REGIONS: RegionNode[] = [
    { id: 'lima', name: 'Lima', x: 118, y: 185, sedes: 3, color: '#2a9d8f' },
    { id: 'junin', name: 'Huancayo (Junín)', x: 158, y: 178, sedes: 2, color: '#f4a261' },
    { id: 'ayacucho', name: 'Ayacucho', x: 176, y: 212, sedes: 4, color: '#e9c46a' },
    { id: 'apurimac', name: 'Abancay / Andahuaylas', x: 196, y: 224, sedes: 8, color: '#9f3f04' },
    { id: 'cusco', name: 'Cusco', x: 222, y: 214, sedes: 6, color: '#0e2e6d' },
];

export default function PeruMap({ totalAgencias }: { totalAgencias: number }) {
    const [active, setActive] = useState<RegionNode>(PERU_REGIONS[3]);

    return (
        <div id="mapa-peru" className="card-interactive rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="font-display text-sm font-bold text-slate-800">Mapa de Sedes · Perú</h2>
                    <p className="text-xs text-slate-500">Cobertura regional ({totalAgencias} agencias registradas)</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-all">
                    <MapPin className="h-3.5 w-3.5" style={{ color: active.color }} />
                    {active.name}
                </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-12 sm:items-center">
                <div className="relative flex justify-center rounded-xl bg-slate-50/90 p-3 sm:col-span-6">
                    <svg
                        viewBox="0 0 320 340"
                        className="h-60 w-auto drop-shadow-xs"
                        aria-label="Mapa regional del Perú"
                    >
                        <path
                            d="M115,28 L155,22 L195,48 L215,82 L248,118 L272,158 L258,195 L268,238 L244,272 L212,298 L178,318 L155,292 L138,262 L112,232 L92,195 L72,158 L54,118 L68,78 L88,48 Z"
                            fill="#e2e8f0"
                            stroke="#94a3b8"
                            strokeWidth="2"
                            strokeLinejoin="round"
                            className="transition-colors duration-300"
                        />
                        {PERU_REGIONS.map((region) => {
                            const isSelected = active.id === region.id;
                            return (
                                <g
                                    key={region.id}
                                    className="cursor-pointer"
                                    onMouseEnter={() => setActive(region)}
                                    onClick={() => setActive(region)}
                                >
                                    {isSelected && (
                                        <circle
                                            cx={region.x}
                                            cy={region.y}
                                            r="12"
                                            fill={region.color}
                                            className="animate-pulse-ring"
                                        />
                                    )}
                                    <circle
                                        cx={region.x}
                                        cy={region.y}
                                        r={isSelected ? '7.5' : '5'}
                                        fill={region.color}
                                        stroke="#ffffff"
                                        strokeWidth="2"
                                        className="transition-all duration-200"
                                    />
                                </g>
                            );
                        })}
                    </svg>
                </div>

                <div className="space-y-2 sm:col-span-6">
                    {PERU_REGIONS.map((region) => {
                        const isSelected = active.id === region.id;
                        return (
                            <button
                                key={region.id}
                                type="button"
                                onClick={() => setActive(region)}
                                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-all duration-200 ${
                                    isSelected
                                        ? 'translate-x-1 border-slate-300 bg-slate-100/90 font-semibold text-slate-900 shadow-2xs'
                                        : 'border-slate-100 bg-slate-50/60 text-slate-600 hover:translate-x-0.5 hover:bg-slate-100/70'
                                }`}
                            >
                                <span className="flex items-center gap-2">
                                    <span
                                        className={`h-2.5 w-2.5 rounded-full transition-transform ${
                                            isSelected ? 'scale-125' : ''
                                        }`}
                                        style={{ backgroundColor: region.color }}
                                    />
                                    {region.name}
                                </span>
                                <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700 ring-1 ring-slate-200/70">
                                    {region.sedes}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
