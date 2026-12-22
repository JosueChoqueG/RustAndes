import { Form, Head, Link } from '@inertiajs/react';

export default function Register() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-[#0d1b2a] via-[#1d2d44] to-slate-900 p-4">
            <Head title="Crear Cuenta · AndesAdmin" />
            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl">
                <div className="bg-linear-to-r from-[#0d1b2a] to-[#1d2d44] px-6 py-5 text-center text-white">
                    <h1 className="font-display text-xl font-bold">
                        Registro de Usuario <span className="text-amber-300">AndesAdmin</span>
                    </h1>
                </div>
                <div className="h-1 w-full bg-linear-to-r from-[#9f3f04] via-[#f4a261] to-[#2a9d8f]" />

                <Form action="/register" method="post" className="space-y-4 p-6">
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Nombre completo
                                </label>
                                <input
                                    name="name"
                                    required
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                                />
                                {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Correo electrónico
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                                />
                                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Contraseña</label>
                                <input
                                    type="password"
                                    name="password"
                                    required
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                                />
                                {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Confirmar contraseña
                                </label>
                                <input
                                    type="password"
                                    name="password_confirmation"
                                    required
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-xl bg-linear-to-r from-[#9f3f04] to-[#f4a261] py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
                            >
                                {processing ? 'Registrando...' : 'Registrarse'}
                            </button>
                            <div className="pt-1 text-center text-xs text-slate-500">
                                ¿Ya tienes cuenta?{' '}
                                <Link href="/login" className="font-semibold text-amber-700 hover:underline">
                                    Inicia sesión
                                </Link>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </div>
    );
}
