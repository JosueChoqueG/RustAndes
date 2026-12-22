import { Link } from '@inertiajs/react';
import type { PaginationLink } from '../types';

interface Props {
    links: PaginationLink[];
    total?: number;
    from?: number | null;
    to?: number | null;
}

export default function Pagination({ links, total, from, to }: Props) {
    if (!links || links.length <= 3) {
        return total !== undefined ? (
            <div className="mt-4 text-xs text-slate-500">
                Total de registros: <span className="font-semibold text-slate-700">{total}</span>
            </div>
        ) : null;
    }

    return (
        <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-4 sm:flex-row">
            <div className="text-xs text-slate-500">
                {total !== undefined && (
                    <>
                        Mostrando <span className="font-semibold text-slate-700">{from ?? 0}</span> a{' '}
                        <span className="font-semibold text-slate-700">{to ?? 0}</span> de{' '}
                        <span className="font-semibold text-slate-700">{total}</span> registros
                    </>
                )}
            </div>
            <nav className="flex flex-wrap items-center gap-1">
                {links.map((link, index) =>
                    link.url ? (
                        <Link
                            key={index}
                            href={link.url}
                            preserveScroll
                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                link.active
                                    ? 'bg-amber-600 text-white shadow-sm'
                                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ) : (
                        <span
                            key={index}
                            className="rounded-lg px-2.5 py-1.5 text-xs text-slate-400"
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ),
                )}
            </nav>
        </div>
    );
}
