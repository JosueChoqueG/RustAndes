interface Props {
    status?: string | null;
}

export default function StatusBadge({ status }: Props) {
    const val = status ?? 'Sin estado';
    const lower = val.toLowerCase();

    let color = 'bg-slate-100 text-slate-700 border-slate-200';
    let dot = 'bg-slate-400';

    if (
        (lower.includes('operativo') && !lower.includes('observacion')) ||
        lower === 'optimo' ||
        lower === 'atendido' ||
        lower === 'preventivo'
    ) {
        color = 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
        dot = 'bg-emerald-500';
    } else if (
        lower.includes('observacion') ||
        lower.includes('mantenimiento') ||
        lower === 'regular' ||
        lower === 'pendiente' ||
        lower === 'derivado' ||
        lower === 'media'
    ) {
        color = 'bg-amber-50 text-amber-800 border-amber-200/80';
        dot = 'bg-amber-500';
    } else if (
        lower.includes('baja') ||
        lower.includes('fuera') ||
        lower === 'deficiente' ||
        lower === 'correctivo' ||
        lower === 'alta' ||
        lower === 'falla' ||
        lower.includes('atasco')
    ) {
        color = 'bg-rose-50 text-rose-700 border-rose-200/80';
        dot = 'bg-rose-500';
    } else if (lower === 'bueno') {
        color = 'bg-sky-50 text-sky-700 border-sky-200/80';
        dot = 'bg-sky-500';
    }

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight whitespace-nowrap ${color}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
            {val}
        </span>
    );
}
