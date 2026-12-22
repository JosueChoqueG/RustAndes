import { Head, Link } from '@inertiajs/react';

interface Props {
    authenticated: boolean;
    stats: {
        equipos: number;
        impresoras: number;
        oficinas: number;
    };
}

export default function Welcome({ authenticated, stats }: Props) {
    return (
        <div className="min-h-screen bg-linear-to-br from-[#0d1b2a] via-[#1d2d44] to-slate-900 text-white">
            <Head title="AndesPC · Sistema de Gestión TI" />
            <div className="h-1.5 w-full bg-linear-to-r from-[#9f3f04] via-[#f4a261] via-50% to-[#2a9d8f]" />

            <div className="mx-auto max-w-5xl px-6 py-16">
                <header className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/15 font-display text-lg font-extrabold text-amber-300">
                            AP
                        </span>
                        <div>
                            <div className="font-display text-2xl font-bold">
                                Andes<span className="text-amber-300">Admin</span>
                            </div>
                            <div className="text-xs text-slate-300">
                                Plataforma de Inventario & Soporte TI (Laravel for Rust)
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {authenticated ? (
                            <Link
                                href="/dashboard"
                                className="rounded-xl bg-linear-to-r from-[#9f3f04] to-[#f4a261] px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
                            >
                                Ir al Panel Principal →
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="rounded-xl bg-linear-to-r from-[#9f3f04] to-[#f4a261] px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
                                >
                                    Iniciar Sesión
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                                >
                                    Registrarse
                                </Link>
                            </>
                        )}
                    </div>
                </header>

                <section className="mt-16 grid gap-10 lg:grid-cols-2 lg:items-center">
                    <div>
                        <span className="inline-block rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
                            Infraestructura & Activos TI · Rust Edition
                        </span>
                        <h1 className="mt-4 font-display text-4xl leading-tight font-extrabold sm:text-5xl">
                            Control integral de equipos, impresoras, mantenimientos y conectividad.
                        </h1>
                        <p className="mt-4 text-base leading-relaxed text-slate-300">
                            Gestiona agencias, oficinas, computadoras, impresoras, contadoras de billetes, informes
                            técnicos, hojas de vida, incidencias y sincronización automática con{' '}
                            <strong className="text-amber-300">Andes-Agent</strong>.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xs">
                            <div className="text-xs font-semibold tracking-wider text-amber-300 uppercase">
                                Computadoras Registradas
                            </div>
                            <div className="mt-1 font-display text-3xl font-extrabold">{stats.equipos}</div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xs">
                            <div className="text-xs font-semibold tracking-wider text-emerald-300 uppercase">
                                Impresoras & Térmicas POS
                            </div>
                            <div className="mt-1 font-display text-3xl font-extrabold">{stats.impresoras}</div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xs">
                            <div className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
                                Oficinas Conectadas
                            </div>
                            <div className="mt-1 font-display text-3xl font-extrabold">{stats.oficinas}</div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
