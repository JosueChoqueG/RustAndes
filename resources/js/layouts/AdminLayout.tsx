import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import Modal from '../components/Modal';
import type { SharedProps } from '../types';

interface AdminLayoutProps {
    title: string;
    children: ReactNode;
    actions?: ReactNode;
}

const CATALOG_LINKS = [
    { href: '/agencias', label: 'Agencias' },
    { href: '/oficinas', label: 'Oficinas' },
    { href: '/marcas', label: 'Marcas' },
    { href: '/modelos', label: 'Modelos' },
    { href: '/tipoequipos', label: 'Tipos de Equipo' },
    { href: '/hardwares', label: 'Hardware' },
    { href: '/sistemaoperativos', label: 'Sistemas Operativos' },
    { href: '/responsables', label: 'Responsables' },
];

const ASSET_LINKS = [
    { href: '/admin/computadoras', label: 'Computadoras' },
    { href: '/admin/impresoras', label: 'Impresoras' },
    { href: '/admin/contabilletes', label: 'Contadoras Billetes' },
];

const OPERATION_LINKS = [
    { href: '/admin/mantenimientos', label: 'Mantenimientos' },
    { href: '/admin/informes-impresora', label: 'Informes Impresoras' },
    { href: '/admin/incidencias', label: 'Incidencias TI' },
    { href: '/admin/bitacora', label: 'Bitácora de Cambios' },
];

export default function AdminLayout({ title, children, actions }: AdminLayoutProps) {
    const page = usePage<SharedProps>();
    const currentUrl = page.url;
    const user = page.props.auth?.user;
    const flash = (page.flash ?? {}) as Record<string, unknown>;
    const toast = typeof flash.toast === 'string' ? flash.toast : null;
    const flashError = typeof flash.error === 'string' ? flash.error : null;

    const isCatalogActive = CATALOG_LINKS.some((l) => currentUrl.startsWith(l.href));
    const [catalogsOpen, setCatalogsOpen] = useState(isCatalogActive);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [registerOpen, setRegisterOpen] = useState(false);

    const isActive = (href: string) =>
        currentUrl === href || currentUrl.startsWith(`${href}?`) || currentUrl.startsWith(`${href}/`);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800">
            <Head title={`${title} · AndesAdmin`} />

            <header className="sticky top-0 z-30 shadow-md print:hidden">
                <div className="flex h-15 items-center justify-between bg-linear-to-r from-[#0d1b2a] to-[#1d2d44] px-4 text-white lg:px-6">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen((v) => !v)}
                            className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1.5 text-amber-300 lg:hidden"
                        >
                            ☰
                        </button>
                        <Link href="/dashboard" className="flex items-center gap-2.5">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/15 font-display text-sm font-extrabold text-amber-300">
                                AP
                            </span>
                            <span className="font-display text-xl font-bold tracking-tight">
                                Andes<span className="font-normal text-amber-300">Admin</span>
                            </span>
                        </Link>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setRegisterOpen(true)}
                            className="rounded-xl bg-linear-to-r from-[#9f3f04] to-[#f4a261] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
                        >
                            + Nuevo Usuario
                        </button>

                        {user && (
                            <div className="flex items-center gap-2 border-l border-white/15 pl-3">
                                <Link
                                    href="/profile"
                                    className="hidden text-right text-xs leading-tight hover:text-amber-300 sm:block"
                                >
                                    <div className="font-semibold text-white">{user.name}</div>
                                    <div className="text-slate-300">{user.email}</div>
                                </Link>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="rounded-lg border border-rose-400/30 bg-rose-500/15 px-2.5 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/30"
                                >
                                    Salir
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
                <div className="h-1 w-full bg-linear-to-r from-[#9f3f04] via-[#f4a261] via-50% to-[#2a9d8f]" />
            </header>

            <div className="flex">
                {mobileOpen && (
                    <div
                        className="fixed inset-0 z-20 bg-slate-950/50 lg:hidden"
                        onClick={() => setMobileOpen(false)}
                    />
                )}

                <aside
                    className={`fixed inset-y-0 left-0 z-20 w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white px-3 py-5 pt-20 transition-transform lg:static lg:translate-x-0 lg:pt-5 print:hidden ${
                        mobileOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
                >
                    <Link
                        href="/dashboard"
                        className={`mb-2 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                            isActive('/dashboard')
                                ? 'border-l-4 border-amber-600 bg-amber-50 text-slate-900'
                                : 'text-slate-600 hover:bg-slate-100'
                        }`}
                    >
                        <span>Panel Principal</span>
                    </Link>

                    <div className="mt-4 mb-1.5 px-3 font-display text-[11px] font-bold tracking-wider text-[#9f3f04] uppercase">
                        Inventarios TI
                    </div>

                    <button
                        type="button"
                        onClick={() => setCatalogsOpen((v) => !v)}
                        className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                            isCatalogActive
                                ? 'bg-amber-50/70 font-semibold text-slate-900'
                                : 'text-slate-600 hover:bg-slate-100'
                        }`}
                    >
                        <span>Gestión PC (Catálogos)</span>
                        <span className="text-xs text-slate-400">{catalogsOpen ? '▾' : '▸'}</span>
                    </button>

                    {catalogsOpen && (
                        <div className="mt-1 ml-3 space-y-0.5 border-l border-slate-200 pl-3">
                            {CATALOG_LINKS.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`block rounded-lg px-3 py-1.5 text-xs transition ${
                                        isActive(item.href)
                                            ? 'bg-amber-50 font-semibold text-amber-800'
                                            : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    )}

                    <div className="mt-2 space-y-1">
                        {ASSET_LINKS.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                                    isActive(item.href)
                                        ? 'border-l-4 border-amber-600 bg-amber-50 font-semibold text-slate-900'
                                        : 'text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>

                    <div className="mt-5 mb-1.5 px-3 font-display text-[11px] font-bold tracking-wider text-[#9f3f04] uppercase">
                        Soporte & Control
                    </div>
                    <div className="space-y-1">
                        {OPERATION_LINKS.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                                    isActive(item.href)
                                        ? 'border-l-4 border-amber-600 bg-amber-50 font-semibold text-slate-900'
                                        : 'text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>

                    <div className="mt-5 mb-1.5 px-3 font-display text-[11px] font-bold tracking-wider text-[#9f3f04] uppercase">
                        Conectividad
                    </div>
                    <Link
                        href="/admin/servicios-internet"
                        className={`flex items-center rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                            isActive('/admin/servicios-internet')
                                ? 'border-l-4 border-amber-600 bg-amber-50 font-semibold text-slate-900'
                                : 'text-slate-600 hover:bg-slate-100'
                        }`}
                    >
                        Servicios de Internet
                    </Link>
                </aside>

                <main className="min-w-0 grow p-4 lg:p-7 print:p-0">
                    {toast && (
                        <div
                            role="status"
                            className="mb-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-xs print:hidden"
                        >
                            <span>✓ {toast}</span>
                        </div>
                    )}

                    {flashError && (
                        <div
                            role="alert"
                            className="mb-5 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 shadow-xs print:hidden"
                        >
                            <span>⚠ {flashError}</span>
                        </div>
                    )}

                    <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center print:hidden">
                        <h1 className="font-display text-2xl font-bold text-slate-900">{title}</h1>
                        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
                    </div>

                    {children}
                </main>
            </div>

            <Modal
                open={registerOpen}
                title="Registrar Nuevo Usuario TI"
                onClose={() => setRegisterOpen(false)}
                maxWidth="md"
            >
                <Form action="/register" method="post" onSuccess={() => setRegisterOpen(false)} className="space-y-4">
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Nombre completo
                                </label>
                                <input
                                    name="name"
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
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">Contraseña</label>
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
                                    Confirmar contraseña
                                </label>
                                <input
                                    type="password"
                                    name="password_confirmation"
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setRegisterOpen(false)}
                                    className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                                >
                                    {processing ? 'Guardando...' : 'Crear Usuario'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </Modal>
        </div>
    );
}
