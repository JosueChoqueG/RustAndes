import { Form, Head, Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    Banknote,
    Building2,
    CheckCircle2,
    ChevronDown,
    Cpu,
    FileText,
    Globe,
    History,
    Layers,
    LayoutDashboard,
    LogOut,
    MapPin,
    Menu,
    Monitor,
    Printer,
    ShieldCheck,
    SlidersHorizontal,
    Tag,
    UserPlus,
    Users,
    Wrench,
    X,
} from 'lucide-react';
import { useMemo, useState, type ComponentType, type ReactNode } from 'react';
import Modal from '../components/Modal';
import ThemeSwitcher from '../components/ThemeSwitcher';
import { usePermissions } from '../hooks/usePermissions';
import { useSpotlight } from '../hooks/useSpotlight';
import type { SharedProps } from '../types';

interface AdminLayoutProps {
    title: string;
    subtitle?: string;
    children: ReactNode;
    actions?: ReactNode;
}

interface NavItem {
    href: string;
    label: string;
    icon: ComponentType<{ className?: string }>;
    permission?: string;
}

const CATALOG_LINKS: NavItem[] = [
    { href: '/agencias', label: 'Agencias', icon: Building2, permission: 'catalogs.manage' },
    { href: '/oficinas', label: 'Oficinas', icon: Layers, permission: 'catalogs.manage' },
    { href: '/marcas', label: 'Marcas', icon: Tag, permission: 'catalogs.manage' },
    { href: '/modelos', label: 'Modelos', icon: Cpu, permission: 'catalogs.manage' },
    { href: '/tipoequipos', label: 'Tipos de Equipo', icon: SlidersHorizontal, permission: 'catalogs.manage' },
    { href: '/hardwares', label: 'Hardware', icon: Cpu, permission: 'catalogs.manage' },
    { href: '/sistemaoperativos', label: 'Sistemas Operativos', icon: Monitor, permission: 'catalogs.manage' },
    { href: '/responsables', label: 'Responsables', icon: Users, permission: 'catalogs.manage' },
];

const ASSET_LINKS: NavItem[] = [
    { href: '/computadoras', label: 'Computadoras', icon: Monitor, permission: 'computadoras.view' },
    { href: '/impresoras', label: 'Impresoras', icon: Printer, permission: 'impresoras.view' },
    { href: '/contabilletes', label: 'Contadoras Billetes', icon: Banknote, permission: 'contabilletes.manage' },
];

const OPERATION_LINKS: NavItem[] = [
    { href: '/mantenimientos', label: 'Mantenimientos', icon: Wrench, permission: 'mantenimientos.manage' },
    { href: '/informes-impresora', label: 'Informes Impresoras', icon: FileText, permission: 'informes.manage' },
    { href: '/bitacora', label: 'Bitácora de Cambios', icon: History, permission: 'bitacora.view' },
    { href: '/servicios-internet', label: 'Servicios Internet', icon: Globe, permission: 'internet.manage' },
];

const SECURITY_LINKS: NavItem[] = [
    { href: '/usuarios', label: 'Usuarios', icon: Users, permission: 'users.manage' },
    { href: '/roles', label: 'Roles & Permisos', icon: ShieldCheck, permission: 'roles.manage' },
    { href: '/profile', label: 'Mi Perfil', icon: SlidersHorizontal },
];

function userInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
}

export default function AdminLayout({ title, subtitle, children, actions }: AdminLayoutProps) {
    useSpotlight();

    const page = usePage<SharedProps>();
    const { can } = usePermissions();
    const currentUrl = page.url;
    const user = page.props.auth?.user;
    const flash = (page.flash ?? {}) as Record<string, unknown>;
    const toast = typeof flash.toast === 'string' ? flash.toast : null;
    const flashError = typeof flash.error === 'string' ? flash.error : null;

    const canDashboard = can('dashboard.view');
    const canCatalogs = can('catalogs.manage');
    const canManageUsers = can('users.manage');

    const visibleAssets = useMemo(() => ASSET_LINKS.filter((item) => !item.permission || can(item.permission)), [can]);
    const visibleOperations = useMemo(
        () => OPERATION_LINKS.filter((item) => !item.permission || can(item.permission)),
        [can],
    );
    const visibleSecurity = useMemo(
        () => SECURITY_LINKS.filter((item) => !item.permission || can(item.permission)),
        [can],
    );

    const homeHref = useMemo(() => {
        if (canDashboard) return '/dashboard';
        if (visibleAssets.length > 0) return visibleAssets[0].href;
        if (visibleOperations.length > 0) return visibleOperations[0].href;
        if (canCatalogs) return '/agencias';
        if (visibleSecurity.length > 0) return visibleSecurity[0].href;
        return '/profile';
    }, [canCatalogs, canDashboard, visibleAssets, visibleOperations, visibleSecurity]);

    const primaryRoleLabel =
        user?.roles && user.roles.length > 0 ? user.roles.map((r) => r.name).join(', ') : 'Sin rol asignado';

    const isCatalogActive = CATALOG_LINKS.some((l) => currentUrl.startsWith(l.href));
    const [catalogsOpen, setCatalogsOpen] = useState(isCatalogActive);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [registerOpen, setRegisterOpen] = useState(false);

    const isActive = (href: string) =>
        currentUrl === href || currentUrl.startsWith(`${href}?`) || currentUrl.startsWith(`${href}/`);

    const navItemClass = (active: boolean) =>
        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200 ${
            active
                ? 'sidebar-active font-medium'
                : 'border border-transparent text-slate-300 hover:bg-white/6 hover:text-white'
        }`;

    return (
        <div className="relative min-h-screen text-slate-800">
            <Head title={`${title} · AndesAdmin`} />

            {/* Fondo Aurora Animado */}
            <div className="aurora-bg print:hidden" aria-hidden="true">
                <div className="aurora-orb orb-1" />
                <div className="aurora-orb orb-2" />
                <div className="aurora-orb orb-3" />
            </div>

            {/* Backdrop móvil */}
            {mobileOpen && (
                <div
                    className="animate-fade-in fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs lg:hidden print:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar oscuro fijo */}
            <aside
                className={`sidebar-gradient fixed inset-y-0 left-0 z-40 flex w-64 flex-col justify-between p-4 text-slate-300 transition-transform duration-300 ease-out lg:translate-x-0 print:hidden ${
                    mobileOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex min-h-0 flex-1 flex-col">
                    <div className="mb-5 flex items-center justify-between border-b border-slate-700/60 px-2 pb-4">
                        <Link href={homeHref} className="group flex items-center gap-3">
                            <span
                                className="flex h-10 w-10 items-center justify-center rounded-xl font-extrabold text-white shadow-lg ring-2 ring-white/20 transition group-hover:scale-105"
                                style={{ background: 'var(--theme-btn)' }}
                            >
                                A
                            </span>
                            <div className="leading-none">
                                <span className="block text-lg font-extrabold tracking-wide text-white">
                                    Andes<span style={{ color: 'var(--theme-accent-soft)' }}>Admin</span>
                                </span>
                                <span className="mt-1 block text-[10px] tracking-[0.2em] text-slate-400 uppercase">
                                    TI Control
                                </span>
                            </div>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setMobileOpen(false)}
                            aria-label="Cerrar menú"
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <nav className="flex-1 space-y-1 overflow-y-auto pr-1 text-sm">
                        {canDashboard && (
                            <>
                                <p className="px-3 pb-1 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
                                    Principal
                                </p>
                                <Link href="/dashboard" className={navItemClass(isActive('/dashboard'))}>
                                    <LayoutDashboard className="h-4 w-4 shrink-0" />
                                    <span>Panel de Control TI</span>
                                </Link>
                            </>
                        )}

                        {(canCatalogs || visibleAssets.length > 0) && (
                            <>
                                <p className="px-3 pt-4 pb-1 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
                                    Inventarios
                                </p>
                                {canCatalogs && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setCatalogsOpen((v) => !v)}
                                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                                                isCatalogActive
                                                    ? 'bg-white/10 font-medium text-white'
                                                    : 'text-slate-300 hover:bg-white/6 hover:text-white'
                                            }`}
                                        >
                                            <span className="flex items-center gap-3">
                                                <SlidersHorizontal className="h-4 w-4 shrink-0" />
                                                Gestión PC
                                            </span>
                                            <ChevronDown
                                                className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                                                    catalogsOpen ? 'rotate-180' : ''
                                                }`}
                                            />
                                        </button>

                                        {catalogsOpen && (
                                            <div className="animate-fade-in mt-1 ml-4 space-y-0.5 border-l border-slate-700/70 pl-2.5">
                                                {CATALOG_LINKS.map((item) => {
                                                    const Icon = item.icon;
                                                    const active = isActive(item.href);
                                                    return (
                                                        <Link
                                                            key={item.href}
                                                            href={item.href}
                                                            className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition ${
                                                                active
                                                                    ? 'bg-white/12 font-semibold text-white'
                                                                    : 'text-slate-400 hover:bg-white/6 hover:text-slate-100'
                                                            }`}
                                                        >
                                                            <Icon className="h-3.5 w-3.5 shrink-0" />
                                                            {item.label}
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </>
                                )}

                                {visibleAssets.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={navItemClass(isActive(item.href))}
                                        >
                                            <Icon className="h-4 w-4 shrink-0" />
                                            <span>{item.label}</span>
                                        </Link>
                                    );
                                })}
                            </>
                        )}

                        {visibleOperations.length > 0 && (
                            <>
                                <p className="px-3 pt-4 pb-1 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
                                    Operaciones
                                </p>
                                {visibleOperations.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={navItemClass(isActive(item.href))}
                                        >
                                            <Icon className="h-4 w-4 shrink-0" />
                                            <span>{item.label}</span>
                                        </Link>
                                    );
                                })}
                            </>
                        )}

                        {canDashboard && (
                            <>
                                <p className="px-3 pt-4 pb-1 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
                                    Análisis
                                </p>
                                <Link href="/mapa-peru" className={navItemClass(isActive('/mapa-peru'))}>
                                    <MapPin className="h-4 w-4 shrink-0" />
                                    <span>Mapa de Perú</span>
                                </Link>
                            </>
                        )}

                        <p className="px-3 pt-4 pb-1 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
                            Seguridad
                        </p>
                        {visibleSecurity.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link key={item.href} href={item.href} className={navItemClass(isActive(item.href))}>
                                    <Icon className="h-4 w-4 shrink-0" />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </aside>

            {/* Área principal */}
            <div className="relative z-10 min-h-screen lg:pl-64 print:pl-0">
                <main className="animate-fade-in min-w-0 p-4 sm:p-6 lg:p-8 print:p-0">
                    {toast && (
                        <div
                            role="status"
                            className="animate-slide-up glass-static mb-5 flex items-center gap-2.5 rounded-2xl border-emerald-200/90 bg-emerald-50/85 px-4 py-3 text-sm font-medium text-emerald-800 print:hidden"
                        >
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            <span>{toast}</span>
                        </div>
                    )}

                    {flashError && (
                        <div
                            role="alert"
                            className="animate-slide-up glass-static mb-5 flex items-center gap-2.5 rounded-2xl border-rose-200/90 bg-rose-50/85 px-4 py-3 text-sm font-medium text-rose-800 print:hidden"
                        >
                            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                            <span>{flashError}</span>
                        </div>
                    )}

                    <header className="mb-7 flex flex-wrap items-center justify-between gap-4 print:hidden">
                        <div className="flex items-start gap-3">
                            <button
                                type="button"
                                onClick={() => setMobileOpen(true)}
                                aria-label="Abrir menú"
                                className="glass-static mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-700 transition hover:text-slate-900 lg:hidden"
                            >
                                <Menu className="h-5 w-5" />
                            </button>
                            <div>
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                    {title}
                                </h1>
                                {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            {actions}
                            <ThemeSwitcher variant="light" />
                            {canManageUsers && (
                                <button
                                    type="button"
                                    onClick={() => setRegisterOpen(true)}
                                    title="Nuevo usuario"
                                    aria-label="Nuevo usuario"
                                    className="glass-static inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 transition hover:border-orange-300/70 hover:text-slate-900"
                                >
                                    <UserPlus className="h-4 w-4" />
                                </button>
                            )}

                            {user && (
                                <div className="glass-static flex items-center gap-2 rounded-xl py-1 pr-1.5 pl-1.5">
                                    <Link
                                        href="/profile"
                                        title={`Mi perfil (${user.name} · ${primaryRoleLabel})`}
                                        className="flex items-center gap-2 rounded-lg pr-1 transition hover:opacity-85"
                                    >
                                        <span
                                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white shadow-xs"
                                            style={{ background: 'var(--theme-btn)' }}
                                        >
                                            {userInitials(user.name)}
                                        </span>
                                        <span className="hidden max-w-40 leading-tight sm:block">
                                            <span className="block truncate text-xs font-bold text-slate-800">
                                                {user.name}
                                            </span>
                                            <span className="block truncate text-[10px] text-slate-500">
                                                {primaryRoleLabel}
                                            </span>
                                        </span>
                                    </Link>
                                    <Link
                                        href="/logout"
                                        method="post"
                                        as="button"
                                        title="Cerrar sesión"
                                        aria-label="Cerrar sesión"
                                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-rose-600 transition hover:bg-rose-50 hover:text-rose-700"
                                    >
                                        <LogOut className="h-3.5 w-3.5" />
                                    </Link>
                                </div>
                            )}
                        </div>
                    </header>

                    {children}
                </main>
            </div>

            {canManageUsers && (
                <Modal
                    open={registerOpen}
                    title="Registrar Nuevo Usuario TI"
                    onClose={() => setRegisterOpen(false)}
                    maxWidth="md"
                >
                    <Form
                        action="/register"
                        method="post"
                        onSuccess={() => setRegisterOpen(false)}
                        className="space-y-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Nombre completo
                                    </label>
                                    <input
                                        name="name"
                                        required
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20 focus:outline-none"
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
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20 focus:outline-none"
                                    />
                                    {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                                        Contraseña
                                    </label>
                                    <input
                                        type="password"
                                        name="password"
                                        required
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20 focus:outline-none"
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
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20 focus:outline-none"
                                    />
                                </div>
                                <div className="flex justify-end gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setRegisterOpen(false)}
                                        className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="theme-btn rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm disabled:opacity-50"
                                    >
                                        {processing ? 'Guardando...' : 'Crear Usuario'}
                                    </button>
                                </div>
                            </>
                        )}
                    </Form>
                </Modal>
            )}
        </div>
    );
}
