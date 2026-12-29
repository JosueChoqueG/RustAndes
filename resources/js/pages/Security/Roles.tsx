import { router } from '@inertiajs/react';
import { CheckSquare, Lock, Pencil, Plus, ShieldCheck, Square, Trash2, Users } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import Modal from '../../components/Modal';
import AdminLayout from '../../layouts/AdminLayout';
import type { Permission, Role } from '../../types';

interface Props {
    roles: Role[];
    permissions: Permission[];
}

interface RoleFormState {
    name: string;
    slug: string;
    description: string;
    permission_ids: number[];
}

const EMPTY_FORM: RoleFormState = {
    name: '',
    slug: '',
    description: '',
    permission_ids: [],
};

const ADMIN_ROLE_SLUG = 'administrador-ti';
const PROTECTED_ADMIN_SLUGS = new Set(['users.manage', 'roles.manage']);

export default function Roles({ roles, permissions }: Props) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Role | null>(null);
    const [form, setForm] = useState<RoleFormState>(EMPTY_FORM);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const groupedPermissions = useMemo(() => {
        const map = new Map<string, Permission[]>();
        for (const perm of permissions) {
            const list = map.get(perm.group_name) ?? [];
            list.push(perm);
            map.set(perm.group_name, list);
        }
        return Array.from(map.entries());
    }, [permissions]);

    const protectedAdminPermIds = useMemo(
        () => permissions.filter((p) => PROTECTED_ADMIN_SLUGS.has(p.slug)).map((p) => p.id),
        [permissions],
    );

    const isEditingAdminRole = editing?.slug === ADMIN_ROLE_SLUG;

    const isPermLocked = (perm: Permission) => isEditingAdminRole && PROTECTED_ADMIN_SLUGS.has(perm.slug);

    const openCreate = () => {
        setEditing(null);
        setForm(EMPTY_FORM);
        setErrors({});
        setModalOpen(true);
    };

    const openEdit = (role: Role) => {
        const initialIds = (role.permissions ?? []).map((p) => p.id);
        const mergedIds =
            role.slug === ADMIN_ROLE_SLUG ? Array.from(new Set([...initialIds, ...protectedAdminPermIds])) : initialIds;

        setEditing(role);
        setForm({
            name: role.name,
            slug: role.slug,
            description: role.description ?? '',
            permission_ids: mergedIds,
        });
        setErrors({});
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditing(null);
        setErrors({});
    };

    const togglePermission = (perm: Permission) => {
        if (isPermLocked(perm)) {
            return;
        }
        setForm((prev) => ({
            ...prev,
            permission_ids: prev.permission_ids.includes(perm.id)
                ? prev.permission_ids.filter((id) => id !== perm.id)
                : [...prev.permission_ids, perm.id],
        }));
    };

    const toggleGroup = (perms: Permission[]) => {
        const ids = perms.map((p) => p.id);
        const allSelected = ids.every((id) => form.permission_ids.includes(id));

        setForm((prev) => ({
            ...prev,
            permission_ids: allSelected
                ? prev.permission_ids.filter(
                      (id) => !ids.includes(id) || (isEditingAdminRole && protectedAdminPermIds.includes(id)),
                  )
                : Array.from(new Set([...prev.permission_ids, ...ids])),
        }));
    };

    const selectAllPermissions = () => {
        setForm((prev) => ({ ...prev, permission_ids: permissions.map((p) => p.id) }));
    };

    const clearAllPermissions = () => {
        setForm((prev) => ({
            ...prev,
            permission_ids: isEditingAdminRole ? [...protectedAdminPermIds] : [],
        }));
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        const payload = {
            name: form.name,
            slug: form.slug.trim() || null,
            description: form.description.trim() || null,
            permission_ids: form.permission_ids,
        };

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
            router.put(`/roles/${editing.id}`, payload, options);
        } else {
            router.post('/roles', payload, options);
        }
    };

    const handleDelete = (role: Role) => {
        if (role.is_system) {
            return;
        }
        if (confirm(`¿Eliminar el rol "${role.name}"?`)) {
            router.delete(`/roles/${role.id}`);
        }
    };

    return (
        <AdminLayout title="Roles & Permisos">
            <div className="mb-4 flex flex-wrap items-center justify-end gap-2.5">
                <button
                    type="button"
                    onClick={openCreate}
                    className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700"
                >
                    <span className="inline-flex items-center gap-1.5">
                        <Plus className="h-3.5 w-3.5" />
                        Nuevo Rol
                    </span>
                </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {roles.length === 0 && (
                    <div className="animate-slide-up rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 md:col-span-2 xl:col-span-3">
                        Aún no hay roles registrados. Crea uno con el botón superior o ejecuta{' '}
                        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">db:seed</code>.
                    </div>
                )}

                {roles.map((role, idx) => {
                    const perms = role.permissions ?? [];
                    const previewPerms = perms.slice(0, 4);
                    const remaining = perms.length - previewPerms.length;

                    return (
                        <article
                            key={role.id}
                            style={{ animationDelay: `${Math.min(idx, 5) * 60}ms` }}
                            className="animate-slide-up card-interactive flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                                            <ShieldCheck className="theme-icon-active h-5 w-5" />
                                        </span>
                                        <div>
                                            <h2 className="font-display text-sm font-bold text-slate-900">
                                                {role.name}
                                            </h2>
                                            <div className="font-mono text-[11px] text-slate-400">{role.slug}</div>
                                        </div>
                                    </div>
                                    {role.is_system && (
                                        <span
                                            title="Rol protegido del sistema"
                                            className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200"
                                        >
                                            <Lock className="h-3 w-3" />
                                            Sistema
                                        </span>
                                    )}
                                </div>

                                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                                    {role.description || 'Sin descripción registrada.'}
                                </p>

                                <div className="mt-4 flex flex-wrap gap-1.5">
                                    {previewPerms.length === 0 && (
                                        <span className="text-[11px] text-slate-400 italic">
                                            Sin permisos asignados
                                        </span>
                                    )}
                                    {previewPerms.map((p) => (
                                        <span
                                            key={p.id}
                                            className="rounded-lg bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200/80"
                                        >
                                            {p.name}
                                        </span>
                                    ))}
                                    {remaining > 0 && (
                                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                                            +{remaining} más
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                                <div className="flex items-center gap-3 text-xs text-slate-500">
                                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                                        <Users className="h-3.5 w-3.5 text-slate-400" />
                                        {role.users_count ?? 0} usuarios
                                    </span>
                                    <span>·</span>
                                    <span>{perms.length} permisos</span>
                                </div>

                                <div className="space-x-1 whitespace-nowrap">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(role)}
                                        title="Editar rol y permisos"
                                        aria-label="Editar rol y permisos"
                                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-700 transition hover:bg-slate-100"
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(role)}
                                        disabled={role.is_system}
                                        title={
                                            role.is_system ? 'No se puede eliminar un rol del sistema' : 'Eliminar rol'
                                        }
                                        aria-label="Eliminar rol"
                                        className="inline-flex items-center justify-center rounded-lg border border-rose-200 p-1.5 text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>

            <div className="animate-slide-up stagger-3 mt-6 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-sm font-bold text-slate-800">
                        Catálogo de Permisos ({permissions.length})
                    </h2>
                    <span className="text-xs text-slate-500">{groupedPermissions.length} módulos</span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {groupedPermissions.map(([group, perms]) => (
                        <div key={group} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                            <div className="mb-2 flex items-center justify-between">
                                <span className="font-display text-xs font-bold tracking-wide text-slate-700 uppercase">
                                    {group}
                                </span>
                                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
                                    {perms.length}
                                </span>
                            </div>
                            <ul className="space-y-1.5">
                                {perms.map((p) => (
                                    <li key={p.id} className="text-[11px]">
                                        <div className="font-semibold text-slate-800">{p.name}</div>
                                        <div className="font-mono text-[10px] text-slate-400">{p.slug}</div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            <Modal
                open={modalOpen}
                title={editing ? `Editar Rol · ${editing.name}` : 'Nuevo Rol'}
                onClose={closeModal}
                maxWidth="2xl"
            >
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">Nombre del rol</label>
                            <input
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                                maxLength={100}
                                placeholder="Ej: Soporte Regional"
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20 focus:outline-none"
                            />
                            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-700">
                                Slug {editing?.is_system ? '(protegido)' : '(opcional, automático)'}
                            </label>
                            <input
                                value={form.slug}
                                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                                disabled={Boolean(editing?.is_system)}
                                maxLength={100}
                                placeholder="soporte-regional"
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
                            />
                            {errors.slug && <p className="mt-1 text-xs text-rose-600">{errors.slug}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">Descripción</label>
                        <input
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            maxLength={255}
                            placeholder="Resumen de responsabilidades de este rol..."
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20 focus:outline-none"
                        />
                        {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description}</p>}
                    </div>

                    <div>
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-700">
                                Permisos ({form.permission_ids.length} / {permissions.length})
                            </span>
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={selectAllPermissions}
                                    title="Seleccionar todos"
                                    aria-label="Seleccionar todos"
                                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-700 transition hover:bg-slate-100"
                                >
                                    <CheckSquare className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={clearAllPermissions}
                                    title="Limpiar selección"
                                    aria-label="Limpiar selección"
                                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-700 transition hover:bg-slate-100"
                                >
                                    <Square className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>

                        <div className="max-h-72 space-y-3 overflow-y-auto rounded-xl border border-slate-200 p-3">
                            {groupedPermissions.map(([group, perms]) => {
                                const allChecked = perms.every((p) => form.permission_ids.includes(p.id));
                                return (
                                    <div key={group} className="space-y-1.5">
                                        <div className="flex items-center justify-between border-b border-slate-100 pb-1">
                                            <span className="font-display text-[11px] font-bold tracking-wider text-slate-600 uppercase">
                                                {group}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => toggleGroup(perms)}
                                                className="theme-icon-active text-[11px] font-semibold hover:underline"
                                            >
                                                {allChecked ? 'Quitar grupo' : 'Marcar grupo'}
                                            </button>
                                        </div>
                                        <div className="grid gap-1.5 sm:grid-cols-2">
                                            {perms.map((p) => {
                                                const checked = form.permission_ids.includes(p.id);
                                                const locked = isPermLocked(p);
                                                return (
                                                    <label
                                                        key={p.id}
                                                        className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-xs transition ${
                                                            locked ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'
                                                        } ${
                                                            checked
                                                                ? 'border-slate-400 bg-slate-50'
                                                                : 'border-slate-100 hover:bg-slate-50/70'
                                                        }`}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            disabled={locked}
                                                            onChange={() => togglePermission(p)}
                                                            className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 accent-slate-800 disabled:cursor-not-allowed"
                                                        />
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center justify-between gap-1">
                                                                <span className="font-semibold text-slate-800">
                                                                    {p.name}
                                                                </span>
                                                                {locked && (
                                                                    <Lock className="h-3 w-3 shrink-0 text-amber-700" />
                                                                )}
                                                            </div>
                                                            <div className="font-mono text-[10px] text-slate-400">
                                                                {p.slug}
                                                            </div>
                                                        </div>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        {errors.permission_ids && <p className="mt-1 text-xs text-rose-600">{errors.permission_ids}</p>}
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
                            {processing ? 'Guardando...' : editing ? 'Actualizar Rol' : 'Crear Rol'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
