import Pagination from '../../components/Pagination';
import AdminLayout from '../../layouts/AdminLayout';
import type { BitacoraCambio, Paginator } from '../../types';

export default function Bitacora({ registros }: { registros: Paginator<BitacoraCambio> }) {
    return (
        <AdminLayout title="Bitácora de Cambios y Auditoría (Andes-Agent)">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase">
                            <tr>
                                <th className="px-3 py-2.5">Fecha</th>
                                <th className="px-3 py-2.5">Modelo / ID</th>
                                <th className="px-3 py-2.5">Acción</th>
                                <th className="px-3 py-2.5">Usuario / IP</th>
                                <th className="px-3 py-2.5">Cambios</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {registros.data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-3 py-8 text-center text-slate-400">
                                        No hay registros en la bitácora de cambios.
                                    </td>
                                </tr>
                            )}
                            {registros.data.map((r) => (
                                <tr key={r.id} className="hover:bg-slate-50">
                                    <td className="px-3 py-2.5 font-mono text-[11px] whitespace-nowrap">
                                        {r.created_at}
                                    </td>
                                    <td className="px-3 py-2.5 font-semibold capitalize">
                                        {r.modelo_type} #{r.modelo_id}
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold">
                                            {r.accion}
                                        </span>
                                    </td>
                                    <td className="px-3 py-2.5 text-slate-600">
                                        {r.user?.name ?? 'Andes-Agent'} ({r.ip_address ?? '—'})
                                    </td>
                                    <td className="max-w-md px-3 py-2.5 font-mono text-[11px] text-slate-600">
                                        {r.datos_nuevos ? JSON.stringify(r.datos_nuevos) : '—'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination links={registros.links} total={registros.total} from={registros.from} to={registros.to} />
            </div>
        </AdminLayout>
    );
}
