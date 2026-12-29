import { Form, usePage } from '@inertiajs/react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import type { AuthUser, SharedProps } from '../../types';

export default function Edit({ user }: { user: AuthUser }) {
    const { props } = usePage<SharedProps>();
    const roles = props.auth?.user?.roles ?? user.roles ?? [];
    const permissions = props.auth?.permissions ?? [];

    return (
        <AdminLayout title="Mi Perfil">
            <div className="max-w-4xl space-y-6">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="font-display text-sm font-bold text-slate-900">Roles y Acceso Activo</h2>
                            <p className="text-xs text-slate-500">
                                Tus permisos determinan qué módulos puedes consultar o editar en el sistema.
                            </p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                            {permissions.length} permisos habilitados
                        </span>
                    </div>

                    {roles.length === 0 ? (
                        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                            <div>
                                <div className="font-bold">Tu cuenta aún no tiene un rol asignado</div>
                                <p className="mt-0.5 text-amber-800">
                                    Solicita a un Administrador TI que te asigne un rol desde el módulo de Usuarios para
                                    habilitar los módulos correspondientes.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="mt-3 flex flex-wrap gap-2">
                            {roles.map((r) => (
                                <span
                                    key={r.id}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800 ring-1 ring-slate-200"
                                >
                                    <ShieldCheck className="theme-icon-active h-3.5 w-3.5" />
                                    {r.name}
                                </span>
                            ))}
                        </div>
                    )}
                </section>

                <div className="grid gap-6 lg:grid-cols-2">
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <h2 className="font-display text-base font-bold text-slate-900">Información Personal</h2>
                        <Form action="/profile" method="patch" className="mt-4 space-y-4">
                            {({ errors, processing }) => (
                                <>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Nombre
                                        </label>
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
                                        {errors.password && (
                                            <p className="mt-1 text-xs text-rose-600">{errors.password}</p>
                                        )}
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
            </div>
        </AdminLayout>
    );
}
