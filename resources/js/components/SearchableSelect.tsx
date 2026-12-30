import { Check, ChevronDown, Search, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface SelectOption {
    value: string;
    label: string;
    sublabel?: string;
    keywords?: string;
}

interface SearchableSelectProps {
    value: string;
    onChange: (value: string) => void;
    options: SelectOption[];
    placeholder?: string;
    searchPlaceholder?: string;
    allLabel?: string | null;
    disabled?: boolean;
    className?: string;
    ariaLabel?: string;
    name?: string;
    size?: 'md' | 'sm';
}

interface PanelPosition {
    left: number;
    width: number;
    top?: number;
    bottom?: number;
}

function normalizeText(value: string): string {
    return value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

export default function SearchableSelect({
    value,
    onChange,
    options,
    placeholder = 'Seleccionar...',
    searchPlaceholder = 'Buscar...',
    allLabel = null,
    disabled = false,
    className = '',
    ariaLabel,
    name,
    size = 'md',
}: SearchableSelectProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const [position, setPosition] = useState<PanelPosition | null>(null);

    const containerRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLUListElement>(null);

    const selectedOption = useMemo(() => options.find((opt) => opt.value === value) ?? null, [options, value]);

    const filteredOptions = useMemo(() => {
        const needle = normalizeText(query.trim());
        const base = allLabel !== null ? [{ value: '', label: allLabel }, ...options] : options;

        if (!needle) {
            return base;
        }

        return base.filter((opt) => {
            if (opt.value === '' && allLabel !== null) {
                return normalizeText(opt.label).includes(needle);
            }
            const haystack = normalizeText(`${opt.label} ${opt.sublabel ?? ''} ${opt.keywords ?? ''}`);
            return haystack.includes(needle);
        });
    }, [allLabel, options, query]);

    useEffect(() => {
        if (!open) return;

        const handlePointerDown = (event: MouseEvent) => {
            const target = event.target as Node;
            if (!containerRef.current?.contains(target) && !panelRef.current?.contains(target)) {
                setOpen(false);
                setQuery('');
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        return () => document.removeEventListener('mousedown', handlePointerDown);
    }, [open]);

    useLayoutEffect(() => {
        if (!open) return;

        const updatePosition = () => {
            const rect = containerRef.current?.getBoundingClientRect();
            if (!rect) return;
            const spaceBelow = window.innerHeight - rect.bottom;
            const flip = spaceBelow < 300 && rect.top > spaceBelow;
            setPosition({
                left: rect.left,
                width: Math.max(rect.width, 208),
                ...(flip ? { bottom: window.innerHeight - rect.top + 6 } : { top: rect.bottom + 6 }),
            });
        };

        updatePosition();
        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);
        return () => {
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
        };
    }, [open]);

    useEffect(() => {
        if (open) {
            setActiveIndex(0);
            const frame = requestAnimationFrame(() => inputRef.current?.focus());
            return () => cancelAnimationFrame(frame);
        }
    }, [open]);

    useEffect(() => {
        setActiveIndex(0);
    }, [query]);

    useEffect(() => {
        if (!open || !listRef.current) return;
        const activeEl = listRef.current.querySelector<HTMLElement>(`[data-option-index="${activeIndex}"]`);
        activeEl?.scrollIntoView({ block: 'nearest' });
    }, [activeIndex, open]);

    const selectValue = (nextValue: string) => {
        onChange(nextValue);
        setOpen(false);
        setQuery('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!open) {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                e.preventDefault();
                if (!disabled) setOpen(true);
            }
            return;
        }

        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
            setQuery('');
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((prev) => Math.min(prev + 1, Math.max(0, filteredOptions.length - 1)));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((prev) => Math.max(prev - 1, 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const target = filteredOptions[activeIndex];
            if (target) {
                selectValue(target.value);
            }
        }
    };

    const displayText = selectedOption ? selectedOption.label : (allLabel ?? placeholder);
    const hasValue = value !== '' && selectedOption !== null;

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            {name && <input type="hidden" name={name} value={value} />}

            <button
                type="button"
                disabled={disabled}
                aria-label={ariaLabel ?? placeholder}
                aria-expanded={open}
                aria-haspopup="listbox"
                onClick={() => {
                    if (!disabled) setOpen((v) => !v);
                }}
                onKeyDown={handleKeyDown}
                className={`flex w-full items-center justify-between gap-2 border bg-white px-3 text-left ${
                    size === 'sm' ? 'rounded-lg py-1.5' : 'rounded-xl py-2'
                } text-xs transition outline-none ${
                    open ? 'border-slate-500 ring-2 ring-slate-500/20' : 'border-slate-300 hover:border-slate-400'
                } ${disabled ? 'cursor-not-allowed bg-slate-100 text-slate-400' : 'cursor-pointer text-slate-800'}`}
                style={
                    open
                        ? {
                              borderColor: 'var(--theme-primary)',
                              boxShadow: '0 0 0 3px var(--theme-ring)',
                          }
                        : undefined
                }
            >
                <span className={`truncate ${hasValue ? 'font-medium text-slate-800' : 'text-slate-500'}`}>
                    {displayText}
                </span>
                <span className="flex shrink-0 items-center gap-1">
                    {hasValue && !disabled && (
                        <span
                            role="button"
                            tabIndex={0}
                            title="Limpiar selección"
                            aria-label="Limpiar selección"
                            onClick={(e) => {
                                e.stopPropagation();
                                selectValue('');
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    selectValue('');
                                }
                            }}
                            className="rounded-md p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                            <X className="h-3 w-3" />
                        </span>
                    )}
                    <ChevronDown
                        className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
                    />
                </span>
            </button>

            {open &&
                position &&
                createPortal(
                    <div
                        ref={panelRef}
                        style={position}
                        className="animate-scale-in fixed z-[70] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
                    >
                        <div className="relative border-b border-slate-100 bg-slate-50/70 p-2">
                            <Search className="pointer-events-none absolute top-1/2 left-4 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <input
                                ref={inputRef}
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={searchPlaceholder}
                                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-7 pl-7 text-xs text-slate-800 outline-none focus:border-slate-400"
                            />
                            {query && (
                                <button
                                    type="button"
                                    onClick={() => setQuery('')}
                                    aria-label="Borrar búsqueda"
                                    className="absolute top-1/2 right-3.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            )}
                        </div>

                        <ul ref={listRef} role="listbox" className="max-h-60 overflow-y-auto p-1.5 text-xs">
                            {filteredOptions.length === 0 ? (
                                <li className="px-3 py-4 text-center text-slate-400">Sin coincidencias</li>
                            ) : (
                                filteredOptions.map((opt, idx) => {
                                    const isSelected = opt.value === value;
                                    const isHighlighted = idx === activeIndex;
                                    return (
                                        <li
                                            key={`${opt.value}-${idx}`}
                                            data-option-index={idx}
                                            role="option"
                                            aria-selected={isSelected}
                                        >
                                            <button
                                                type="button"
                                                onMouseEnter={() => setActiveIndex(idx)}
                                                onClick={() => selectValue(opt.value)}
                                                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition ${
                                                    isHighlighted ? 'bg-slate-100' : ''
                                                }`}
                                                style={
                                                    isSelected
                                                        ? {
                                                              backgroundColor: 'var(--theme-soft)',
                                                              color: 'var(--theme-soft-text)',
                                                          }
                                                        : undefined
                                                }
                                            >
                                                <span className="min-w-0">
                                                    <span
                                                        className={`block truncate ${isSelected ? 'font-semibold' : ''}`}
                                                    >
                                                        {opt.label}
                                                    </span>
                                                    {opt.sublabel && (
                                                        <span className="block truncate text-[10px] text-slate-400">
                                                            {opt.sublabel}
                                                        </span>
                                                    )}
                                                </span>
                                                {isSelected && (
                                                    <Check className="theme-icon-active h-3.5 w-3.5 shrink-0" />
                                                )}
                                            </button>
                                        </li>
                                    );
                                })
                            )}
                        </ul>
                    </div>,
                    document.body,
                )}
        </div>
    );
}
