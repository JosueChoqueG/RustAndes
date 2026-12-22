import { Form, Head, Link } from '@inertiajs/react';

export default function Login() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-[#0d1b2a] via-[#1d2d44] to-slate-900 p-4">
            <Head title="Iniciar Sesión · AndesAdmin" />
            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl">
                <div className="bg-linear-to-r from-[#0d1b2a] to-[#1d2d44] px-6 py-6 text-center text-white">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/15 font-display text-lg font-extrabold text-amber-300">
                        AP
                    </div>
                    <h1 className="mt-3 font-display text-2xl font-bold">
                        Andes<span className="text-amber-300">Admin</span>
                    </h1>
                    <p className="mt-1 text-xs text-slate-300">Ingresa tus credenciales para acceder al panel TI</p>
                </div>
                <div className="h-1 w-full bg-linear-to-r from-[#9f3f04] via-[#f4a261] to-[#2a9d8f]" />

                <Form action="/login" method="post" className="space-y-4 p-6">
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Correo electrónico
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    placeholder="admin@andes.pe"
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                                />
                                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Contraseña</label>
                                <input
                                    type="password"
                                    name="password"
                                    required
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
                                />
                                {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
                            </div>

                            <label className="flex items-center gap-2 text-xs text-slate-600">
                                <input type="checkbox" name="remember" className="rounded border-slate-300" />
                                Recordar sesión en este equipo
                            </label>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-xl bg-linear-to-r from-[#9f3f04] to-[#f4a261] py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
                            >
                                {processing ? 'Ingresando...' : 'Iniciar Sesión'}
                            </button>

                            <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
                                <Link href="/" className="hover:text-slate-800">
                                    ← Inicio
                                </Link>
                                <Link href="/register" className="font-semibold text-amber-700 hover:underline">
                                    Crear cuenta
                                </Link>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </div>
    );
}
