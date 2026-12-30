import type { ReactNode } from 'react';

export function highlightMatch(text: string | null | undefined, query: string): ReactNode {
    const raw = text ?? '';
    const trimmed = query.trim();
    if (!raw || !trimmed) return raw;

    const escaped = trimmed.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = raw.split(regex);

    return parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
            <mark key={idx} className="rounded bg-amber-200 px-0.5 text-slate-900">
                {part}
            </mark>
        ) : (
            part
        ),
    );
}
