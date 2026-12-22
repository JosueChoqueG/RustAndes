interface Props {
    status?: string | null;
}

export default function StatusBadge({ status }: Props) {
    const val = status ?? 'Sin estado';
    const lower = val.toLowerCase();

    let color = 'bg-slate-100 text-slate-700 border-slate-200';
    if (
        (lower.includes('operativo') && !lower.includes('observacion')) ||
        lower === 'optimo' ||
        lower === 'atendido' ||
        lower === 'preventivo'
    ) {
        color = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    } else if (
        lower.includes('observacion') ||
        lower.includes('mantenimiento') ||
        lower === 'regular' ||
        lower === 'pendiente' ||
        lower === 'derivado' ||
        lower === 'media'
    ) {
        color = 'bg-amber-50 text-amber-700 border-amber-200';
    } else if (
        lower.includes('baja') ||
        lower.includes('fuera') ||
        lower === 'deficiente' ||
        lower === 'correctivo' ||
        lower === 'alta' ||
        lower === 'falla' ||
        lower.includes('atasco')
    ) {
        color = 'bg-rose-50 text-rose-700 border-rose-200';
    } else if (lower === 'bueno' || lower === 'baja') {
        color = 'bg-sky-50 text-sky-700 border-sky-200';
    }

    return (
        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${color}`}>
            {val}
        </span>
    );
}
