import { router, usePage } from '@inertiajs/react';
import { Loader2, Lock, Pencil, Plus, RotateCcw, Search, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import { usePermissions } from '../../hooks/usePermissions';
import { useReactiveFilters } from '../../hooks/useReactiveFilters';
import AdminLayout from '../../layouts/AdminLayout';
import type { AuthUser, Paginator, Role, SharedProps } from '../../types';

interface Props {
    usuarios: Paginator<AuthUser>;
    roles: Role[];
    filters: {
        search?: string | null;
        role_id?: number | null;
    };
}

interface UserFormState {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    role_ids: number[];
}

const EMPTY_FORM: UserFormState = {
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role_ids: [],
};

const ADMIN_ROLE_SLUG = 'administrador-ti';

function isPrivilegedRole(role: Role): boolean {
    if (role.slug === ADMIN_ROLE_SLUG) return true;
    return (role.permissions ?? []).some((p) => p.slug === 'roles.manage' || p.slug === 'users.manage');
}

function userIsSystemAdmin(user: AuthUser): boolean {
    return (user.roles ?? []).some((r) => r.slug === ADMIN_ROLE_SLUG);
}

export default function Usuarios({ usuarios, roles, filters }: Props) {
    const { props } = usePage<SharedProps>();
    const { can } = usePermissions();
    const currentUser = props.auth?.user;
    const canManageRoles = can('roles.manage');

    const [search, setSearch] = useState(filters.search ?? '');
    const [roleFilter, setRoleFilter] = useState(filters.role_id ? String(filters.role_id) : '');

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<AuthUser | null>(null);
    const [form, setForm] = useState<UserFormState>(EMPTY_FORM);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const { apply, applyDebounced, reset, loading } = useReactiveFilters('/usuarios');

    const roleOptions = useMemo(
        () =>
            roles.map((r) => ({
                value: String(r.id),
                label: r.name,
                sublabel: r.slug,
            })),
        [roles],
    );

    const hasFilters = Boolean(search || roleFilter);

    const resetFilters = () => {
        setSearch('');
        setRoleFilter('');
        reset();
    };

    const openCreate = () => {
        setEditing(null);
        setForm(EMPTY_FORM);
        setErrors({});
        setModalOpen(true);
    };

    const openEdit = (user: AuthUser) => {
        if (!canManageRoles && userIsSystemAdmin(user)) {
            return;
        }
        setEditing(user);
        setForm({
            name: user.name,
            email: user.email,
            password: '',
            password_confirmation: '',
            role_ids: (user.roles ?? []).map((r) => r.id),
        });
        setErrors({});
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditing(null);
        setErrors({});
    };

    const isRoleLocked = (role: Role): boolean => {
        if (!canManageRoles && isPrivilegedRole(role)) {
            return true;
        }
        if (
            editing &&
            currentUser &&
            editing.id === currentUser.id &&
            role.slug === ADMIN_ROLE_SLUG &&
            userIsSystemAdmin(editing)
        ) {
            return true;
        }
        return false;
    };

    const toggleRole = (role: Role) => {
        if (isRoleLocked(role)) {
            return;
        }
        setForm((prev) => ({
            ...prev,
            role_ids: prev.role_ids.includes(role.id)
                ? prev.role_ids.filter((id) => id !== role.id)
                : [...prev.role_ids, role.id],
        }));
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        const payload: Record<string, string | number[]> = {
            name: form.name,
            email: form.email,
            role_ids: form.role_ids,
        };

        if (!editing || form.password.length > 0 || form.password_confirmation.length > 0) {
            payload.password = form.password;
            payload.password_confirmation = form.password_confirmation;
        }

        const options = {
            onSuccess: () => {
                setProcessing(false);
                closeModal();
            },
            onError: (errs: Record<string, string>) => {
                setProcessing(false);
                setErrors(errs);
            },
            onFinish: () => setProcessing(false),
        };

        if (editing) {
            router.put(`/usuarios/${editing.id}`, payload, options);
        } else {
            router.post('/usuarios', payload, options);
        }
    };

    const handleDelete = (user: AuthUser) => {
        if (currentUser && currentUser.id === user.id) {
            return;
        }
        if (!canManageRoles && userIsSystemAdmin(user)) {
            return;
        }
        if (confirm(`¿Eliminar al usuario "${user.name}" (${user.email})?`)) {
            router.delete(`/usuarios/${user.id}`);
        }
    };

    return (
        <AdminLayout title="Usuarios">
            <div className="animate-slide-up rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                <div className="mb-4 flex flex-wrap items-center justify-end gap-2.5">
                    <button
                        type="button"
                        onClick={openCreate}
                        className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700"
                    >
                        <span className="inline-flex items-center gap-1.5">
                            <Plus className="h-3.5 w-3.5" />
                            Nuevo Usuario
                        </span>
                    </button>
                </div>

                <div className="mb-5 flex flex-wrap items-center gap-2.5">
                    <div className="relative min-w-56 flex-1 sm:max-w-sm">
                        {loading ? (
                            <Loader2 className="theme-icon-active pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 animate-spin" />
                        ) : (
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        )}
                        <input
                            value={search}
                            onChange={(e) => {
                                const val = e.target.value;
                                setSearch(val);
                                applyDebounced({ search: val, role_id: roleFilter });
                            }}
                            placeholder="Buscar por nombre o correo..."
                            className="w-full rounded-xl border border-slate-300 py-2 pr-8 pl-9 text-xs outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    apply({ search: '', role_id: roleFilter });
                                }}
                                aria-label="Limpiar búsqueda"
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>
                    <SearchableSelect
                        value={roleFilter}
                        onChange={(val) => {
                            setRoleFilter(val);
                            apply({ search, role_id: val });
                        }}
                        options={roleOptions}
                        allLabel="Todos los roles"
                        searchPlaceholder="Buscar rol..."
                        ariaLabel="Filtrar por rol"
                        className="w-full sm:w-52"
                    />
                    {hasFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            title="Limpiar filtros"
                            aria-label="Limpiar filtros"
                            className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                        >
                            <RotateCcw className="h-4 w-4" />
                        </button>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50/80 text-slate-600 uppercase">
                            <tr>
                                <th className="px-3 py-2.5">Usuario</th>
                                <th className="px-3 py-2.5">Correo</th>
                                <th className="px-3 py-2.5">Roles Asignados</th>
                                <th className="px-3 py-2.5 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {usuarios.data.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-3 py-8 text-center text-slate-400">
                                        No se encontraron usuarios.
                                    </td>
                                </tr>
                            )}
                            {usuarios.data.map((u) => {
                                const isSelf = currentUser?.id === u.id;
                                const protectedAdmin = !canManageRoles && userIsSystemAdmin(u);

                                return (
                                    <tr key={u.id} className="transition hover:bg-slate-50">
                                        <td className="px-3 py-3">
                                            <div className="flex items-center gap-2.5">
                                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 font-display text-xs font-bold text-slate-700">
                                                    {u.name.slice(0, 2).toUpperCase()}
                                                </span>
                                                <div>
                                                    <div className="font-semibold text-slate-900">
                                                        {u.name}
                                                        {isSelf && (
                                                            <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                                                                Tú
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-[11px] text-slate-400">ID #{u.id}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-3 py-3 font-mono text-[11px] text-slate-600">{u.email}</td>
                                        <td className="px-3 py-3">
                                            <div className="flex flex-wrap gap-1.5">
                                                {(!u.roles || u.roles.length === 0) && (
                                                    <span className="text-[11px] text-slate-400 italic">
                                                        Sin rol asignado
                                                    </span>
                                                )}
                                                {(u.roles ?? []).map((r) => (
                                                    <span
                                                        key={r.id}
                                                        className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200"
                                                    >
                                                        <ShieldCheck className="theme-icon-active h-3 w-3" />
                                                        {r.name}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="space-x-1 px-3 py-3 text-right whitespace-nowrap">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(u)}
                                                disabled={protectedAdmin}
                                                title={
                                                    protectedAdmin
                                                        ? 'Requiere permiso Gestionar Roles para editar a un Administrador TI'
                                                        : 'Editar usuario'
                                                }
                                                aria-label="Editar usuario"
                                                className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(u)}
                                                disabled={isSelf || protectedAdmin}
                                                title={
                                                    isSelf
                                                        ? 'No puedes eliminar tu propia cuenta'
                                                        : protectedAdmin
                                                          ? 'Requiere permiso Gestionar Roles para eliminar a un Administrador TI'
                                                          : 'Eliminar usuario'
                                                }
                                                aria-label="Eliminar usuario"
                                                className="inline-flex items-center justify-center rounded-lg border border-rose-200 p-1.5 text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <Pagination links={usuarios.links} total={usuarios.total} from={usuarios.from} to={usuarios.to} />
            </div>

            <Modal
                open={modalOpen}
                title={editing ? `Editar Usuario · ${editing.name}` : 'Nuevo Usuario'}
                onClose={closeModal}
                maxWidth="lg"
            >
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">Nombre completo</label>
                            <input
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                                maxLength={255}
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
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                required
                                maxLength={255}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20 focus:outline-none"
                            />
                            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                {editing ? 'Nueva contraseña (opcional)' : 'Contraseña'}
                            </label>
                            <input
                                type="password"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                required={!editing}
                                placeholder={editing ? 'Dejar vacío para mantener' : ''}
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
                                value={form.password_confirmation}
                                onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
                                required={!editing || form.password.length > 0}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            <Users className="theme-icon-active h-3.5 w-3.5" />
                            <span>Roles asignados</span>
                        </div>
                        {roles.length === 0 ? (
                            <p className="rounded-xl border border-dashed border-slate-200 px-3 py-3 text-xs text-slate-400">
                                Aún no hay roles creados. Ejecuta el seeder o crea roles desde{' '}
                                <span className="font-semibold">/roles</span>.
                            </p>
                        ) : (
                            <div className="grid gap-2 sm:grid-cols-2">
                                {roles.map((r) => {
                                    const checked = form.role_ids.includes(r.id);
                                    const locked = isRoleLocked(r);
                                    return (
                                        <label
                                            key={r.id}
                                            className={`flex items-start gap-2.5 rounded-xl border p-3 transition ${
                                                locked ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
                                            } ${
                                                checked
                                                    ? 'border-slate-400 bg-slate-50 shadow-2xs'
                                                    : 'border-slate-200 bg-white hover:bg-slate-50/70'
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                disabled={locked}
                                                onChange={() => toggleRole(r)}
                                                className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-slate-800 disabled:cursor-not-allowed"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-1">
                                                    <span className="text-xs font-semibold text-slate-800">
                                                        {r.name}
                                                    </span>
                                                    {locked && <Lock className="h-3 w-3 shrink-0 text-amber-700" />}
                                                </div>
                                                {r.description && (
                                                    <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                                                        {r.description}
                                                    </div>
                                                )}
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                        )}
                        {errors.role_ids && <p className="mt-1 text-xs text-rose-600">{errors.role_ids}</p>}
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={closeModal}
                            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="theme-btn rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm disabled:opacity-50"
                        >
                            {processing ? 'Guardando...' : editing ? 'Actualizar' : 'Crear Usuario'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
