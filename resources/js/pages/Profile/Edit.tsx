import { Form } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';
import type { AuthUser } from '../../types';

export default function Edit({ user }: { user: AuthUser }) {
    return (
        <AdminLayout title="Mi Perfil">
            <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="font-display text-base font-bold text-slate-900">Información Personal</h2>
                    <Form action="/profile" method="patch" className="mt-4 space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">Nombre</label>
                                    <input
                                        name="name"
                                        defaultValue={user.name}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
                                        defaultValue={user.email}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                    {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                                </div>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                                >
                                    {processing ? 'Guardando...' : 'Actualizar Perfil'}
                                </button>
                            </>
                        )}
                    </Form>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="font-display text-base font-bold text-slate-900">Cambiar Contraseña</h2>
                    <Form action="/profile/password" method="put" className="mt-4 space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Contraseña actual
                                    </label>
                                    <input
                                        type="password"
                                        name="current_password"
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                    {errors.current_password && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.current_password}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Nueva contraseña
                                    </label>
                                    <input
                                        type="password"
                                        name="password"
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                    {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Confirmar nueva contraseña
                                    </label>
                                    <input
                                        type="password"
                                        name="password_confirmation"
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                                >
                                    {processing ? 'Actualizando...' : 'Cambiar Contraseña'}
                                </button>
                            </>
                        )}
                    </Form>
                </section>
            </div>
        </AdminLayout>
    );
}
