import HojaVidaLayout, { formatDateDMY, splitWorkLines } from '../../components/HojaVidaLayout';
import type { Computadora, Mantenimiento } from '../../types';

interface Props {
    equipo: Computadora;
    tecnico: string;
    historial_mantenimientos: Mantenimiento[];
    fallas_historial: Mantenimiento[];
}

const ESTADOS_HOJA: { label: string; matches: string[] }[] = [
    { label: 'Operativo', matches: ['operativo'] },
    {
        label: 'Operativo con Observacion',
        matches: ['operativo con observacion', 'operativo con observación', 'operativo con observaciones'],
    },
    { label: 'En mantenimiento', matches: ['en mantenimiento'] },
    { label: 'Fuera de servicio', matches: ['fuera de servicio'] },
    { label: 'De baja', matches: ['de baja', 'baja'] },
];

export default function ComputadoraHojaVida({ equipo, tecnico, historial_mantenimientos, fallas_historial }: Props) {
    const oficinaNombre = equipo.oficina?.nombre_oficina ?? 'Abancay';
    const codigo = equipo.numero_serie || String(equipo.id);
    const today = new Date().toISOString().slice(0, 10);
    const pdfFilename = `Hoja-Vida-Equipo-${equipo.numero_serie || equipo.nombre_dispositivo || equipo.id}-${today}`;

    const anioAdquisicion = equipo.fecha_adquisicion ? Number(equipo.fecha_adquisicion.slice(0, 4)) : null;
    const garantia = anioAdquisicion && anioAdquisicion < 2024 ? 'Sin Garantía' : 'Con Garantía';

    const hostUpper = (equipo.nombre_dispositivo ?? '').toUpperCase();
    const area = hostUpper.includes('ADMIN')
        ? 'ADMINISTRACIÓN'
        : hostUpper.includes('CAJA')
          ? 'CAJA'
          : hostUpper.includes('PLAT')
            ? 'PLATAFORMA'
            : hostUpper.includes('CRED')
              ? 'CRÉDITOS'
              : (equipo.oficina?.nombre_oficina ?? 'N/A');

    const sistemaOperativoCompleto =
        [equipo.sistema_operativo?.nombre_so, equipo.sistema_operativo?.edicion, equipo.sistema_operativo?.version]
            .filter(Boolean)
            .join(' ')
            .trim() || 'N/A';

    const estadoActualLower = (equipo.estado_equipo ?? 'Operativo').trim().toLowerCase();
    const ultimoMantenimiento = historial_mantenimientos[0];
    const observacionesGenerales =
        ultimoMantenimiento?.observaciones || equipo.observacion || 'No instalar aplicaciones de fuentes no confiables';

    return (
        <HojaVidaLayout
            title={`Hoja de Vida - ${equipo.nombre_dispositivo}`}
            pdfFilename={pdfFilename}
            headerTitle="HOJA DE VIDA DE EQUIPOS INFORMÁTICOS"
            oficina={oficinaNombre}
            codigo={codigo}
            tecnico={tecnico}
            backHref="/computadoras"
        >
            {/* 1. DATOS GENERALES DEL EQUIPO */}
            <div className="hv-section-title">1. DATOS GENERALES DEL EQUIPO</div>
            <table>
                <tbody>
                    <tr>
                        <th style={{ width: '15%' }}>Tipo Equipo</th>
                        <td style={{ width: '15%' }} className="hv-text-center">
                            {equipo.tipo_equipo?.nombre_tipo ?? 'N/A'}
                        </td>
                        <th style={{ width: '10%' }}>Marca</th>
                        <td style={{ width: '20%' }} className="hv-text-center">
                            {equipo.modelo?.marca?.nombre_marca ?? 'N/A'}
                        </td>
                        <th style={{ width: '10%' }}>Modelo</th>
                        <td style={{ width: '30%' }} className="hv-text-center">
                            {equipo.modelo?.nombre_modelo ?? 'N/A'}
                        </td>
                    </tr>
                    <tr>
                        <th style={{ width: '15%' }}>Fecha Adquisición</th>
                        <td style={{ width: '15%' }} className="hv-text-center">
                            {formatDateDMY(equipo.fecha_adquisicion)}
                        </td>
                        <th style={{ width: '10%' }}>Proveedor</th>
                        <td style={{ width: '20%' }} className="hv-text-center">
                            J&amp;C CORP E.I.R.L
                        </td>
                        <th style={{ width: '10%' }}>Garantía</th>
                        <td style={{ width: '30%' }} className="hv-text-center">
                            {garantia}
                        </td>
                    </tr>
                    <tr>
                        <th style={{ width: '15%' }}>Número Serie</th>
                        <td style={{ width: '15%' }} className="hv-text-center">
                            {equipo.numero_serie || 'N/A'}
                        </td>
                        <th style={{ width: '10%' }}>Ubicación</th>
                        <td style={{ width: '20%' }} className="hv-text-center">
                            {oficinaNombre}
                        </td>
                        <th style={{ width: '10%' }}>Agencia</th>
                        <td style={{ width: '30%' }} className="hv-text-center">
                            {equipo.oficina?.agencia?.nombre_agencia ?? 'N/A'}
                        </td>
                    </tr>
                </tbody>
            </table>

            <table>
                <tbody>
                    <tr>
                        <th style={{ width: '20%' }}>Responsable / Área</th>
                        <td style={{ width: '80%' }} className="hv-text-center">
                            {equipo.responsable?.nombre_responsable ?? 'N/A'} - {area}
                        </td>
                    </tr>
                </tbody>
            </table>

            {/* 2. CARACTERÍSTICAS TÉCNICAS */}
            <div className="hv-section-title">2. CARACTERÍSTICAS TÉCNICAS</div>
            <table>
                <tbody>
                    <tr>
                        <th style={{ width: '15%' }}>Nombre de Host</th>
                        <td style={{ width: '20%' }} className="hv-text-center">
                            {equipo.nombre_dispositivo}
                        </td>
                        <th style={{ width: '15%' }}>Procesador</th>
                        <td style={{ width: '22%' }} className="hv-text-center">
                            {equipo.hardware?.procesador ?? 'N/A'}
                        </td>
                        <th style={{ width: '8%' }}>RAM</th>
                        <td style={{ width: '20%' }} className="hv-text-center">
                            {equipo.hardware?.ram_gb ?? 'N/A'} GB | DDR4
                        </td>
                    </tr>
                    <tr>
                        <th style={{ width: '15%' }}>Disco Principal</th>
                        <td style={{ width: '20%' }} className="hv-text-center">
                            {equipo.hardware?.tipo_almacenamiento ?? 'SSD'}{' '}
                            {equipo.hardware?.almacenamiento_gb ?? 'N/A'} GB
                        </td>
                        <th style={{ width: '15%' }}>Sistema Operativo</th>
                        <td style={{ width: '22%' }} className="hv-text-center">
                            {sistemaOperativoCompleto}
                        </td>
                        <th style={{ width: '8%' }}>CPU</th>
                        <td style={{ width: '20%' }} className="hv-text-center">
                            {equipo.hardware?.procesador ?? 'N/A'}
                        </td>
                    </tr>
                    <tr>
                        <th style={{ width: '15%' }}>Disco Secundario</th>
                        <td style={{ width: '20%' }} className="hv-text-center">
                            N/A
                        </td>
                        <th style={{ width: '15%' }}>Dirección IP</th>
                        <td style={{ width: '22%' }} className="hv-text-center">
                            {equipo.direccion_ip || 'N/A'}
                        </td>
                        <th style={{ width: '8%' }}>MAC</th>
                        <td style={{ width: '20%' }} className="hv-text-center">
                            {equipo.direccion_mac || 'N/A'}
                        </td>
                    </tr>
                </tbody>
            </table>

            {/* 3. HISTORIAL DE MANTENIMIENTO */}
            <div className="hv-section-title">3. HISTORIAL DE MANTENIMIENTO</div>
            <table>
                <thead>
                    <tr>
                        <th style={{ width: '15%' }}>Fecha</th>
                        <th style={{ width: '15%' }}>Tipo</th>
                        <th style={{ width: '70%' }}>Descripción del Trabajo realizado</th>
                    </tr>
                </thead>
                <tbody>
                    {historial_mantenimientos.length === 0 ? (
                        <tr>
                            <td colSpan={3} className="hv-text-center">
                                No hay mantenimientos registrados
                            </td>
                        </tr>
                    ) : (
                        historial_mantenimientos.map((item) => {
                            const lines = splitWorkLines(item.descripcion_mantenimiento);
                            return (
                                <tr key={item.id}>
                                    <td className="hv-text-center">{formatDateDMY(item.fecha_mantenimiento)}</td>
                                    <td className="hv-text-center">{item.tipo_mantenimiento}</td>
                                    <td>
                                        <ul>
                                            {lines.map((trabajo, idx) => (
                                                <li key={idx}>{trabajo}</li>
                                            ))}
                                        </ul>
                                    </td>
                                </tr>
                            );
                        })
                    )}
                </tbody>
            </table>

            {/* 4. REGISTRO DE FALLAS E INCIDENCIAS */}
            <div className="hv-section-title">4. REGISTRO DE FALLAS E INCIDENCIAS</div>
            <table>
                <thead>
                    <tr>
                        <th style={{ width: '15%' }}>Fecha</th>
                        <th style={{ width: '35%' }}>Descripción de la falla</th>
                        <th style={{ width: '50%' }}>Solución Aplicada</th>
                    </tr>
                </thead>
                <tbody>
                    {fallas_historial.length === 0 ? (
                        <tr>
                            <td colSpan={3} className="hv-text-center">
                                No hay fallas registradas
                            </td>
                        </tr>
                    ) : (
                        fallas_historial.map((falla) => (
                            <tr key={falla.id}>
                                <td className="hv-text-center">{formatDateDMY(falla.fecha_mantenimiento)}</td>
                                <td className="hv-text-center">{falla.fallas_detectadas}</td>
                                <td>{falla.soluciones_aplicadas || 'No especificada'}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            {/* 5. ESTADO ACTUAL DEL EQUIPO */}
            <div className="hv-section-title">5. ESTADO ACTUAL DEL EQUIPO</div>
            <table>
                <thead>
                    <tr>
                        <th style={{ width: '25%' }}>Descripción</th>
                        <th style={{ width: '10%' }} className="hv-text-center">
                            Estado
                        </th>
                        <th style={{ width: '65%' }}>Observaciones Generales</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>
                            {ESTADOS_HOJA.map((est) => (
                                <div key={est.label} style={{ marginBottom: '6px' }}>
                                    {est.label}
                                </div>
                            ))}
                        </td>
                        <td className="hv-text-center">
                            {ESTADOS_HOJA.map((est) => {
                                const checked = est.matches.includes(estadoActualLower);
                                return (
                                    <div key={est.label} style={{ marginBottom: '4px' }}>
                                        <input type="radio" readOnly checked={checked} />
                                    </div>
                                );
                            })}
                        </td>
                        <td style={{ fontSize: '11.5px', whiteSpace: 'pre-wrap' }}>{observacionesGenerales}</td>
                    </tr>
                </tbody>
            </table>

            {/* 6. RESPONSABLES */}
            <div className="hv-section-title">6. RESPONSABLES</div>
            <table>
                <thead>
                    <tr>
                        <th style={{ width: '20%' }}></th>
                        <th style={{ width: '32%' }}>NOMBRE Y APELLIDO</th>
                        <th style={{ width: '28%' }}>CARGO</th>
                        <th style={{ width: '20%' }}>FIRMA</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style={{ height: '32px' }}>6.1 Ejecutivo TI</td>
                        <td>{tecnico}</td>
                        <td className="hv-text-center">Asistente de Infraestructura Informática</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td style={{ height: '32px' }}>6.2 Usuario Asignado</td>
                        <td>{equipo.responsable?.nombre_responsable ?? 'N/A'}</td>
                        <td className="hv-text-center">{equipo.responsable?.cargo || 'N/A'}</td>
                        <td></td>
                    </tr>
                </tbody>
            </table>
        </HojaVidaLayout>
    );
}
