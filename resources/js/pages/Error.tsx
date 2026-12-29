import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ShieldAlert, User } from 'lucide-react';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

const TITLES: Record<number, string> = {
    401: 'Sesión requerida',
    403: 'Acceso restringido',
    404: 'Página no encontrada',
    419: 'Sesión expirada',
    429: 'Demasiadas solicitudes',
    500: 'Error interno del servidor',
    503: 'Servicio no disponible',
};

const DESCRIPTIONS: Record<number, string> = {
    401: 'Debes iniciar sesión para continuar.',
    403: 'Tu rol actual no cuenta con los permisos necesarios para acceder a este módulo o ejecutar esta acción.',
    404: 'El recurso o la ruta solicitada no existe.',
    419: 'La página expiró por inactividad. Recarga e inténtalo nuevamente.',
    429: 'Has realizado demasiadas solicitudes. Espera un momento antes de reintentar.',
    500: 'Ocurrió un problema inesperado al procesar la solicitud.',
    503: 'El sistema está temporalmente en mantenimiento.',
};

export default function Error({ error }: Props) {
    const title = TITLES[error.status] ?? 'Aviso del sistema';
    const description = DESCRIPTIONS[error.status] ?? error.message;

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
            <Head title={`${error.status} · ${title}`} />
            <main className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 ring-1 ring-amber-200">
                    <ShieldAlert className="h-7 w-7" />
                </div>
                <div className="mt-4 inline-flex rounded-full bg-slate-100 px-3 py-0.5 font-mono text-xs font-bold text-slate-600">
                    Código {error.status}
                </div>
                <h1 className="mt-2 font-display text-xl font-extrabold text-slate-900">{title}</h1>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{description}</p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => window.history.back()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Volver
                    </button>
                    <Link
                        href="/profile"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-amber-700"
                    >
                        <User className="h-3.5 w-3.5" />
                        Ir a Mi Perfil
                    </Link>
                </div>
            </main>
        </div>
    );
}
