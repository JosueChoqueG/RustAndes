import { Form, Link } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import FormSelect from '../../components/FormSelect';
import type { Impresora } from '../../types';

interface Props {
    impresora: Impresora;
    tecnico_default: string;
    hoy: string;
    tipos_informe: string[];
    estados_equipo: string[];
}

export default function InformeImpresoraCreate({
    impresora,
    tecnico_default,
    hoy,
    tipos_informe,
    estados_equipo,
}: Props) {
    const [pasos, setPasos] = useState<string[]>(['']);

    return (
        <AdminLayout
            title={`Nuevo Informe Técnico · ${impresora.serie_impresora}`}
            actions={
                <Link
                    href="/impresoras"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
                >
                    ← Volver a Impresoras
                </Link>
            }
        >
            <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="mb-5 rounded-xl bg-slate-50 p-4 text-xs">
                    <strong>Impresora:</strong> {impresora.marca?.nombre_marca} {impresora.modelo?.nombre_modelo} ·{' '}
                    <strong>Serie:</strong> {impresora.serie_impresora} · <strong>Oficina:</strong>{' '}
                    {impresora.oficina?.nombre_oficina} ({impresora.oficina?.agencia?.nombre_agencia})
                </div>

                <Form
                    action={`/impresoras/${impresora.id}/informes`}
                    method="post"
                    encType="multipart/form-data"
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid gap-3 sm:grid-cols-4">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Fecha Informe *</label>
                                    <input
                                        type="date"
                                        name="fecha_informe"
                                        defaultValue={hoy}
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Técnico Responsable *</label>
                                    <input
                                        name="tecnico_nombre"
                                        defaultValue={tecnico_default}
                                        required
                                        maxLength={150}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Tipo de Informe *</label>
                                    <FormSelect
                                        name="tipo_informe"
                                        defaultValue="Mantenimiento"
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        {tipos_informe.map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </FormSelect>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Estado Final *</label>
                                    <FormSelect
                                        name="estado_equipo"
                                        defaultValue="OPTIMO"
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    >
                                        {estados_equipo.map((s) => (
                                            <option key={s} value={s}>
                                                {s}
                                            </option>
                                        ))}
                                    </FormSelect>
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold">Incidencias Reportadas *</label>
                                <textarea
                                    name="incidencias"
                                    rows={2}
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                />
                                {errors.incidencias && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.incidencias}</p>
                                )}
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Diagnóstico Técnico</label>
                                    <textarea
                                        name="diagnostico"
                                        rows={2}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Acciones Realizadas</label>
                                    <textarea
                                        name="acciones_realizadas"
                                        rows={2}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="mb-1.5 flex items-center justify-between">
                                    <label className="text-xs font-semibold">
                                        Procedimientos Realizados (paso a paso)
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setPasos([...pasos, ''])}
                                        className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800"
                                    >
                                        + Añadir paso
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    {pasos.map((paso, idx) => (
                                        <div key={idx} className="flex gap-2">
                                            <input
                                                name={`procedimientos[${idx}]`}
                                                value={paso}
                                                onChange={(e) => {
                                                    const next = [...pasos];
                                                    next[idx] = e.target.value;
                                                    setPasos(next);
                                                }}
                                                placeholder={`Paso ${idx + 1}...`}
                                                className="grow rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                                            />
                                            {pasos.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => setPasos(pasos.filter((_, i) => i !== idx))}
                                                    className="rounded-lg border border-rose-200 px-2.5 text-xs text-rose-600"
                                                >
                                                    ✕
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">
                                        Contador de Copias Actual
                                    </label>
                                    <input
                                        type="number"
                                        name="contador_copias"
                                        min={0}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <label className="flex items-center gap-2 pt-6 text-xs font-semibold">
                                    <input type="checkbox" name="en_garantia" />
                                    Equipo actualmente en garantía
                                </label>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="rounded-xl border border-slate-200 p-3">
                                    <label className="mb-1 block text-xs font-semibold">
                                        Imagen Evidencia 01 (opcional)
                                    </label>
                                    <input type="file" name="imagen_01" accept="image/*" className="w-full text-xs" />
                                    <input
                                        name="imagen_01_caption"
                                        placeholder="Leyenda imagen 01"
                                        className="mt-2 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                    />
                                </div>
                                <div className="rounded-xl border border-slate-200 p-3">
                                    <label className="mb-1 block text-xs font-semibold">
                                        Imagen Evidencia 02 (opcional)
                                    </label>
                                    <input type="file" name="imagen_02" accept="image/*" className="w-full text-xs" />
                                    <input
                                        name="imagen_02_caption"
                                        placeholder="Leyenda imagen 02"
                                        className="mt-2 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Recomendaciones</label>
                                    <textarea
                                        name="recomendaciones"
                                        rows={2}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">Observaciones</label>
                                    <textarea
                                        name="observaciones"
                                        rows={2}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end pt-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-amber-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-amber-700"
                                >
                                    {processing ? 'Guardando...' : 'Registrar Informe Técnico'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </AdminLayout>
    );
}
