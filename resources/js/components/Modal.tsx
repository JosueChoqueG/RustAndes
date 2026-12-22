import { useEffect, type ReactNode } from 'react';

interface ModalProps {
    open: boolean;
    title: string;
    onClose: () => void;
    children: ReactNode;
    maxWidth?: 'md' | 'lg' | '2xl' | '4xl';
}

export default function Modal({ open, title, onClose, children, maxWidth = '2xl' }: ModalProps) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;

    const widthClass = {
        md: 'max-w-md',
        lg: 'max-w-lg',
        '2xl': 'max-w-2xl',
        '4xl': 'max-w-4xl',
    }[maxWidth];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-xs">
            <div
                className={`relative max-h-[92vh] w-full ${widthClass} flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl`}
            >
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-3.5 text-white">
                    <h3 className="font-display text-base font-bold tracking-wide">{title}</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg px-2 py-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                        ✕
                    </button>
                </div>
                <div className="overflow-y-auto p-5">{children}</div>
            </div>
        </div>
    );
}
