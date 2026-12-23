import { Check, Palette } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface ThemePalette {
    id: string;
    name: string;
    subtitle: string;
    swatches: [string, string, string];
}

export const THEME_PALETTES: ThemePalette[] = [
    {
        id: 'andes',
        name: 'Andes',
        subtitle: 'Terracota & Oro',
        swatches: ['#0d1b2a', '#9f3f04', '#f4a261'],
    },
    {
        id: 'oceano',
        name: 'Océano',
        subtitle: 'Índigo & Cyan',
        swatches: ['#172554', '#2563eb', '#38bdf8'],
    },
    {
        id: 'esmeralda',
        name: 'Esmeralda',
        subtitle: 'Bosque & Menta',
        swatches: ['#064e3b', '#059669', '#34d399'],
    },
    {
        id: 'amatista',
        name: 'Amatista',
        subtitle: 'Violeta & Rosa',
        swatches: ['#3b0764', '#7c3aed', '#f472b6'],
    },
    {
        id: 'obsidiana',
        name: 'Obsidiana',
        subtitle: 'Pizarra & Azul',
        swatches: ['#09090b', '#334155', '#60a5fa'],
    },
];

const STORAGE_KEY = 'andes_theme';

export function getSavedTheme(): string {
    if (typeof window === 'undefined') return 'andes';
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return THEME_PALETTES.some((p) => p.id === stored) ? (stored as string) : 'andes';
}

export function applyTheme(themeId: string): void {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-theme', themeId);
    try {
        window.localStorage.setItem(STORAGE_KEY, themeId);
    } catch {
        // Ignore storage quota errors in restricted browsing modes...
    }
}

export default function ThemeSwitcher({ variant = 'light' }: { variant?: 'light' | 'dark' }) {
    const [open, setOpen] = useState(false);
    const [current, setCurrent] = useState<string>('andes');
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const initial = getSavedTheme();
        setCurrent(initial);
        applyTheme(initial);
    }, []);

    useEffect(() => {
        if (!open) return;
        const onClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        const onEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', onClickOutside);
        document.addEventListener('keydown', onEscape);
        return () => {
            document.removeEventListener('mousedown', onClickOutside);
            document.removeEventListener('keydown', onEscape);
        };
    }, [open]);

    const handleSelect = (id: string) => {
        setCurrent(id);
        applyTheme(id);
        setOpen(false);
    };

    const activePalette = THEME_PALETTES.find((p) => p.id === current) ?? THEME_PALETTES[0];

    return (
        <div className="relative" ref={containerRef}>
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                title="Cambiar paleta de colores"
                aria-label="Cambiar paleta de colores"
                aria-expanded={open}
                className={
                    variant === 'light'
                        ? 'glass-static inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-orange-300/70 hover:text-slate-900'
                        : 'inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 py-2 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/20'
                }
            >
                <Palette className="h-4 w-4" />
                <span className="hidden items-center gap-1 md:inline-flex">
                    <span
                        className={`h-2.5 w-2.5 rounded-full ring-1 ${
                            variant === 'light' ? 'ring-slate-900/15' : 'ring-white/50'
                        }`}
                        style={{ backgroundColor: activePalette.swatches[2] }}
                    />
                    {activePalette.name}
                </span>
            </button>

            {open && (
                <div className="animate-scale-in absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 text-slate-800 shadow-2xl ring-1 ring-slate-900/5">
                    <div className="px-2.5 py-1.5 font-display text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                        Paleta de colores
                    </div>
                    <div className="mt-1 space-y-1">
                        {THEME_PALETTES.map((palette) => {
                            const selected = palette.id === current;
                            return (
                                <button
                                    key={palette.id}
                                    type="button"
                                    onClick={() => handleSelect(palette.id)}
                                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition ${
                                        selected ? 'bg-slate-100 ring-1 ring-slate-200' : 'hover:bg-slate-50'
                                    }`}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex -space-x-1">
                                            {palette.swatches.map((hex) => (
                                                <span
                                                    key={hex}
                                                    className="h-4 w-4 rounded-full ring-2 ring-white"
                                                    style={{ backgroundColor: hex }}
                                                />
                                            ))}
                                        </span>
                                        <div>
                                            <div className="text-xs font-bold text-slate-800">{palette.name}</div>
                                            <div className="text-[10px] text-slate-500">{palette.subtitle}</div>
                                        </div>
                                    </div>
                                    {selected && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
