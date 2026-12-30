import HojaVidaLayout, { formatDateDMY, splitWorkLines } from '../../components/HojaVidaLayout';
import type { Impresora, Mantenimiento } from '../../types';

interface Props {
    impresora: Impresora;
    tecnico: string;
    historial_mantenimientos: Mantenimiento[];
    fallas_historial: Mantenimiento[];
}

const ESTADOS_IMPRESORA: { label: string; matches: string[] }[] = [
    { label: 'Operativo', matches: ['operativo'] },
    {
        label: 'Operativo con Observación',
        matches: ['operativo con observacion', 'operativo con observación', 'operativo con observaciones'],
    },
    { label: 'En mantenimiento', matches: ['en mantenimiento'] },
    { label: 'Fuera de servicio', matches: ['fuera de servicio'] },
    { label: 'Baja', matches: ['baja', 'de baja'] },
];

export default function ImpresoraHojaVida({ impresora, tecnico, historial_mantenimientos, fallas_historial }: Props) {
    const oficinaNombre = impresora.oficina?.nombre_oficina ?? 'Abancay';
    const codigo = impresora.serie_impresora || String(impresora.id);
    const today = new Date().toISOString().slice(0, 10);
    const pdfFilename = `Hoja-Vida-Impresora-${impresora.serie_impresora || impresora.id}-${today}`;

    const anioCompra = impresora.fecha_adquisicion ? Number(impresora.fecha_adquisicion.slice(0, 4)) : null;
    const anioActual = new Date().getFullYear();
    const garantia = anioCompra && anioActual - anioCompra <= 2 ? 'Con Garantía' : 'Sin Garantía';

    const estadoActualLower = (impresora.estado_impresora ?? '').trim().toLowerCase();
    const observacionesGenerales = historial_mantenimientos[0]?.observaciones || 'Sin observaciones generales';

    return (
        <HojaVidaLayout
            title={`Hoja de Vida - ${impresora.serie_impresora}`}
            pdfFilename={pdfFilename}
            headerTitle="HOJA DE VIDA DE EQUIPOS INFORMÁTICOS (IMPRESORAS)"
            oficina={oficinaNombre}
            codigo={codigo}
            tecnico={tecnico}
            backHref="/impresoras"
        >
            {/* 1. DATOS GENERALES DEL EQUIPO */}
            <div className="hv-section-title">1. DATOS GENERALES DEL EQUIPO</div>
            <table>
                <tbody>
                    <tr>
                        <th style={{ width: '15%' }}>Tipo de impresora</th>
                        <td style={{ width: '15%' }} className="hv-text-center">
                            {impresora.tipo_impresora}
                        </td>
                        <th style={{ width: '10%' }}>Marca</th>
                        <td style={{ width: '20%' }} className="hv-text-center">
                            {impresora.marca?.nombre_marca ?? 'N/A'}
                        </td>
                        <th style={{ width: '10%' }}>Modelo</th>
                        <td style={{ width: '30%' }} className="hv-text-center">
                            {impresora.modelo?.nombre_modelo ?? 'N/A'}
                        </td>
                    </tr>
                    <tr>
                        <th style={{ width: '15%' }}>Fecha Adquisición</th>
                        <td style={{ width: '15%' }} className="hv-text-center">
                            {formatDateDMY(impresora.fecha_adquisicion)}
                        </td>
                        <th style={{ width: '10%' }}>Proveedor</th>
                        <td style={{ width: '20%' }} className="hv-text-center">
                            JHT
                        </td>
                        <th style={{ width: '10%' }}>Garantía</th>
                        <td style={{ width: '30%' }} className="hv-text-center">
                            {garantia}
                        </td>
                    </tr>
                    <tr>
                        <th style={{ width: '15%' }}>Número Serie</th>
                        <td style={{ width: '15%' }} className="hv-text-center">
                            {impresora.serie_impresora}
                        </td>
                        <th style={{ width: '10%' }}>Ubicación</th>
                        <td style={{ width: '20%' }} className="hv-text-center">
                            {oficinaNombre}
                        </td>
                        <th style={{ width: '10%' }}>Agencia</th>
                        <td style={{ width: '30%' }} className="hv-text-center">
                            {impresora.oficina?.agencia?.nombre_agencia ?? 'N/A'}
                        </td>
                    </tr>
                </tbody>
            </table>

            <table>
                <tbody>
                    <tr>
                        <th style={{ width: '20%' }}>Responsable / Área</th>
                        <td style={{ width: '80%' }} className="hv-text-center">
                            {impresora.responsable?.nombre_responsable ?? 'N/A'}
                        </td>
                    </tr>
                </tbody>
            </table>

            {/* 2. CARACTERÍSTICAS TÉCNICAS */}
            <div className="hv-section-title">2. CARACTERÍSTICAS TÉCNICAS</div>
            <table>
                <tbody>
                    <tr>
                        <th style={{ width: '16%' }}>Nombre de Host</th>
                        <td style={{ width: '18%' }} className="hv-text-center">
                            {impresora.nombre_host || 'N/A'}
                        </td>
                        <th style={{ width: '16%' }}>Tipo conexión</th>
                        <td style={{ width: '18%' }} className="hv-text-center">
                            {impresora.tipo_conexion || 'N/A'}
                        </td>
                        <th style={{ width: '14%' }}>Dirección IP</th>
                        <td style={{ width: '18%' }} className="hv-text-center">
                            {impresora.direccion_ip || 'N/A'}
                        </td>
                    </tr>
                    <tr>
                        <th style={{ width: '16%' }}>Velocidad impresión</th>
                        <td style={{ width: '18%' }} className="hv-text-center">
                            {impresora.velocidad_impresion || 'N/A'}
                        </td>
                        <th style={{ width: '16%' }}>Cantidad impresión</th>
                        <td style={{ width: '18%' }} className="hv-text-center">
                            {(impresora.cantidad_impresion ?? 0).toLocaleString('es-PE')}
                        </td>
                        <th style={{ width: '14%' }}>Tipo consumible</th>
                        <td style={{ width: '18%' }} className="hv-text-center">
                            {impresora.tipo_consumible || 'N/A'}
                        </td>
                    </tr>
                    <tr>
                        <th style={{ width: '16%' }}>Modelo consumible</th>
                        <td style={{ width: '18%' }} className="hv-text-center">
                            {impresora.modelo_consumible || 'N/A'}
                        </td>
                        <th style={{ width: '16%' }}>Capacidad impresión</th>
                        <td style={{ width: '18%' }} className="hv-text-center">
                            {(impresora.capacidad_impresion ?? 0).toLocaleString('es-PE')}
                        </td>
                        <th style={{ width: '14%' }}>Cantidad escaneo</th>
                        <td style={{ width: '18%' }} className="hv-text-center">
                            {(impresora.cantidad_escaneo ?? 0).toLocaleString('es-PE')}
                        </td>
                    </tr>
                    <tr>
                        <th style={{ width: '16%' }}>Cant. mantenimientos</th>
                        <td style={{ width: '18%' }} className="hv-text-center">
                            {(impresora.cantidad_mantenimientos ?? 0).toLocaleString('es-PE')}
                        </td>
                        <th style={{ width: '16%' }}>Total fallos</th>
                        <td style={{ width: '18%' }} className="hv-text-center">
                            {(impresora.cantidad_fallos ?? 0).toLocaleString('es-PE')}
                        </td>
                        <th style={{ width: '14%' }}></th>
                        <td style={{ width: '18%' }} className="hv-text-center"></td>
                    </tr>
                </tbody>
            </table>

            {/* 3. HISTORIAL DE MANTENIMIENTO */}
            <div className="hv-section-title">3. HISTORIAL DE MANTENIMIENTO</div>
            <table>
                <thead>
                    <tr>
                        <th style={{ width: '14%' }}>Fecha</th>
                        <th style={{ width: '14%' }}>Tipo</th>
                        <th style={{ width: '44%' }}>Actividad realizada</th>
                        <th style={{ width: '28%' }}>Observaciones mantenimiento</th>
                    </tr>
                </thead>
                <tbody>
                    {historial_mantenimientos.length === 0 ? (
                        <tr>
                            <td colSpan={4} className="hv-text-center">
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
                                    <td>{item.observaciones || 'Sin observaciones'}</td>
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
                        <th style={{ width: '35%' }}>Falla detectada</th>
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

            {/* 5. ESTADO ACTUAL DE LA IMPRESORA */}
            <div className="hv-section-title">5. ESTADO ACTUAL DE LA IMPRESORA</div>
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
                            {ESTADOS_IMPRESORA.map((est) => (
                                <div key={est.label} style={{ marginBottom: '6px' }}>
                                    {est.label}
                                </div>
                            ))}
                        </td>
                        <td className="hv-text-center">
                            {ESTADOS_IMPRESORA.map((est) => {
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
                        <td>{impresora.responsable?.nombre_responsable ?? 'N/A'}</td>
                        <td className="hv-text-center">{impresora.responsable?.cargo || 'N/A'}</td>
                        <td></td>
                    </tr>
                </tbody>
            </table>
        </HojaVidaLayout>
    );
}
