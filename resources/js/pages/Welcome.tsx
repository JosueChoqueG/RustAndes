import { Form, Head, Link } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    Cpu,
    Eye,
    EyeOff,
    FileText,
    Loader2,
    Lock,
    Mail,
    RefreshCw,
    ShieldCheck,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface Props {
    authenticated: boolean;
}

export default function Welcome({ authenticated }: Props) {
    const [loginOpen, setLoginOpen] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (!loginOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setLoginOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [loginOpen]);

    const openLogin = () => {
        setShowPassword(false);
        setLoginOpen(true);
    };

    const closeLogin = () => setLoginOpen(false);

    return (
        <div className="relative min-h-screen overflow-hidden bg-linear-to-br from-[#070f1c] via-[#0f1d32] to-[#0b1220] text-white">
            <Head title="AndesPC · Sistema de Gestión TI" />

            {/* Animated Aurora Orbs */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
                <div className="aurora-orb -top-28 -left-24 h-96 w-96 bg-amber-500/25" />
                <div
                    className="aurora-orb right-[-100px] bottom-[-120px] h-[440px] w-[440px] bg-sky-500/20"
                    style={{ animationDelay: '-5s' }}
                />
                <div
                    className="aurora-orb top-[38%] left-[48%] h-72 w-72 bg-emerald-400/15"
                    style={{ animationDelay: '-9s' }}
                />
                <div
                    className="absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage:
                            'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
                        backgroundSize: '48px 48px',
                    }}
                />
            </div>

            <div className="relative z-10 h-1.5 w-full bg-linear-to-r from-[#9f3f04] via-[#f4a261] via-50% to-[#2a9d8f]" />

            <div className="relative z-10 mx-auto max-w-6xl px-6 py-10 lg:py-16">
                <header className="animate-fade-in flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/35 bg-linear-to-br from-amber-400/25 to-orange-600/15 text-amber-300 shadow-lg shadow-amber-500/15 backdrop-blur-md transition duration-300 hover:scale-105">
                            <Cpu className="h-6 w-6" />
                        </span>
                        <div>
                            <div className="font-display text-2xl font-extrabold tracking-tight">
                                Andes<span className="text-amber-300">Admin</span>
                            </div>
                            <div className="text-xs text-slate-300/90">
                                Plataforma de Inventario & Soporte TI (Laravel for Rust)
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {authenticated ? (
                            <Link
                                href="/dashboard"
                                className="group inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-[#c2410c] via-[#ea580c] to-[#f4a261] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/40 transition duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
                            >
                                Ir al Panel Principal
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                        ) : (
                            <button
                                type="button"
                                onClick={openLogin}
                                className="group inline-flex cursor-pointer items-center gap-2 rounded-xl bg-linear-to-r from-[#c2410c] via-[#ea580c] to-[#f4a261] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/40 transition duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
                            >
                                Iniciar Sesión
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </button>
                        )}
                    </div>
                </header>

                <section className="mt-20 flex flex-col items-center text-center lg:mt-28">
                    <div className="max-w-3xl">
                        <div className="animate-slide-up stagger-1 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1.5 text-xs font-semibold text-amber-200 backdrop-blur-sm">
                            <span className="live-badge relative flex h-2 w-2 rounded-full bg-emerald-400" />
                            <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
                            Infraestructura & Activos TI · Rust Edition
                        </div>

                        <h1 className="animate-slide-up stagger-2 mt-6 font-display text-4xl leading-[1.12] font-extrabold tracking-tight sm:text-5xl lg:text-[3.5rem]">
                            Control integral de{' '}
                            <span className="bg-linear-to-r from-amber-200 via-orange-300 to-teal-300 bg-clip-text text-transparent">
                                equipos, impresoras
                            </span>
                            , mantenimientos y conectividad.
                        </h1>

                        <p className="animate-slide-up stagger-3 mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300/95">
                            Gestiona agencias, oficinas, computadoras, impresoras, contadoras de billetes, informes
                            técnicos, hojas de vida, incidencias y sincronización automática con{' '}
                            <strong className="font-semibold text-amber-300">Andes-Agent</strong>.
                        </p>

                        <div className="animate-slide-up stagger-4 mx-auto mt-10 grid max-w-lg grid-cols-1 gap-3 text-xs text-slate-300 sm:grid-cols-3">
                            <div className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 backdrop-blur-sm">
                                <RefreshCw className="h-4 w-4 shrink-0 text-amber-300" />
                                <span>Sync Andes-Agent</span>
                            </div>
                            <div className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 backdrop-blur-sm">
                                <FileText className="h-4 w-4 shrink-0 text-emerald-300" />
                                <span>Hojas de vida</span>
                            </div>
                            <div className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 backdrop-blur-sm">
                                <Activity className="h-4 w-4 shrink-0 text-sky-300" />
                                <span>Monitoreo TI</span>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Login Modal */}
            {loginOpen && (
                <div
                    className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-md"
                    role="dialog"
                    aria-modal="true"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) closeLogin();
                    }}
                >
                    <div className="animate-scale-in relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-white text-slate-800 shadow-2xl ring-1 ring-black/10">
                        <div className="relative bg-linear-to-br from-[#0b1220] via-[#152538] to-[#1e293b] px-6 py-6 text-white">
                            <button
                                type="button"
                                onClick={closeLogin}
                                aria-label="Cerrar modal"
                                className="absolute top-4 right-4 cursor-pointer rounded-xl p-1.5 text-slate-300 transition hover:rotate-90 hover:bg-white/15 hover:text-white"
                            >
                                <X className="h-4 w-4" />
                            </button>

                            <div className="flex items-center gap-3">
                                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-400/15 text-amber-300 shadow-inner">
                                    <Cpu className="h-5 w-5" />
                                </span>
                                <div>
                                    <h2 className="font-display text-xl font-bold tracking-tight">
                                        Bienvenido de vuelta
                                    </h2>
                                    <p className="text-xs text-slate-300">
                                        Ingresa tus credenciales para acceder a AndesAdmin
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="h-1 w-full bg-linear-to-r from-[#9f3f04] via-[#f4a261] to-[#2a9d8f]" />

                        <Form action="/login" method="post" className="space-y-4 p-6">
                            {({ errors, processing }) => (
                                <>
                                    <div>
                                        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                            Correo electrónico
                                        </label>
                                        <div className="relative">
                                            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type="email"
                                                name="email"
                                                required
                                                autoFocus
                                                placeholder="admin@andes.pe"
                                                className="w-full rounded-xl border border-slate-300 bg-slate-50/70 py-2.5 pr-3.5 pl-10 text-sm transition focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                                            />
                                        </div>
                                        {errors.email && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                            Contraseña
                                        </label>
                                        <div className="relative">
                                            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                name="password"
                                                required
                                                placeholder="••••••••"
                                                className="w-full rounded-xl border border-slate-300 bg-slate-50/70 py-2.5 pr-10 pl-10 text-sm transition focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((v) => !v)}
                                                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </button>
                                        </div>
                                        {errors.password && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.password}</p>
                                        )}
                                    </div>

                                    <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                                        <input
                                            type="checkbox"
                                            name="remember"
                                            className="h-3.5 w-3.5 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                                        />
                                        Recordar sesión en este equipo
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#c2410c] via-[#ea580c] to-[#f4a261] py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? (
                                            <>
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                Ingresando...
                                            </>
                                        ) : (
                                            'Iniciar Sesión'
                                        )}
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </div>
            )}
        </div>
    );
}
