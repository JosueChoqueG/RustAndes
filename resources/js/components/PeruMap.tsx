import { MapPin } from 'lucide-react';

export interface RegionNode {
    id: string;
    name: string;
    x: number;
    y: number;
    sedes: number;
    color: string;
}

export const PERU_REGIONS: RegionNode[] = [
    { id: 'lima', name: 'Lima', x: 70, y: 110, sedes: 3, color: '#10b981' },
    { id: 'huancayo', name: 'Huancayo (Junín)', x: 98, y: 125, sedes: 2, color: '#f97316' },
    { id: 'ayacucho', name: 'Ayacucho', x: 112, y: 145, sedes: 4, color: '#eab308' },
    { id: 'abancay', name: 'Abancay / Andahuaylas', x: 108, y: 162, sedes: 8, color: '#c2410c' },
    { id: 'cusco', name: 'Cusco', x: 135, y: 155, sedes: 6, color: '#1e293b' },
];

interface PeruMapProps {
    totalAgencias: number;
    selectedId: string;
    onSelect: (id: string) => void;
}

export default function PeruMap({ totalAgencias, selectedId, onSelect }: PeruMapProps) {
    const active = PERU_REGIONS.find((r) => r.id === selectedId) ?? PERU_REGIONS[3];

    return (
        <section id="mapa-peru" className="glass h-full rounded-2xl p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Mapa de Sedes · Perú</h2>
                    <p className="text-xs text-slate-500">Cobertura regional ({totalAgencias} agencias registradas)</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-gradient-to-r from-orange-100 to-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-800 shadow-xs">
                    <MapPin className="h-3.5 w-3.5 text-orange-600" />
                    {active.name}
                </span>
            </div>

            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
                <div className="relative flex h-60 items-center justify-center rounded-2xl border border-white bg-gradient-to-br from-slate-50 to-sky-50/60 p-4 shadow-inner">
                    <svg
                        viewBox="0 0 200 240"
                        className="h-52 w-44 drop-shadow-md"
                        role="img"
                        aria-label="Mapa regional del Perú"
                    >
                        <defs>
                            <linearGradient id="peruGrad" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#e2e8f0" />
                                <stop offset="100%" stopColor="#cbd5e1" />
                            </linearGradient>
                        </defs>
                        <path
                            d="M95 20 L135 35 L155 85 L140 140 L165 175 L120 215 L80 195 L65 140 L40 100 L55 55 Z"
                            fill="url(#peruGrad)"
                            stroke="#94a3b8"
                            strokeWidth="2"
                            strokeLinejoin="round"
                        />
                        {PERU_REGIONS.map((region) => {
                            const isSelected = active.id === region.id;
                            return (
                                <g
                                    key={region.id}
                                    onClick={() => onSelect(region.id)}
                                    onMouseEnter={() => onSelect(region.id)}
                                    className="cursor-pointer"
                                >
                                    {isSelected && (
                                        <circle
                                            cx={region.x}
                                            cy={region.y}
                                            r="11"
                                            fill={region.color}
                                            className="animate-pulse-ring"
                                        />
                                    )}
                                    <circle
                                        cx={region.x}
                                        cy={region.y}
                                        r={isSelected ? '7.5' : '5'}
                                        fill={region.color}
                                        stroke={isSelected ? '#ffffff' : 'rgba(255,255,255,0.85)'}
                                        strokeWidth={isSelected ? '2.5' : '1.5'}
                                        className="map-dot"
                                    />
                                </g>
                            );
                        })}
                    </svg>
                </div>

                <div className="space-y-2 text-sm">
                    {PERU_REGIONS.map((region) => {
                        const isSelected = active.id === region.id;
                        return (
                            <button
                                key={region.id}
                                type="button"
                                onClick={() => onSelect(region.id)}
                                className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-left transition ${
                                    isSelected
                                        ? 'branch-active font-semibold text-slate-900'
                                        : 'border-transparent hover:bg-white/80'
                                }`}
                            >
                                <span className="flex items-center gap-2.5">
                                    <span
                                        className="h-2.5 w-2.5 rounded-full shadow-xs"
                                        style={{ backgroundColor: region.color }}
                                    />
                                    <span>{region.name}</span>
                                </span>
                                <span
                                    className={`rounded-md px-2.5 py-0.5 text-xs font-bold ${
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
