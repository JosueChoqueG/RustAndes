import { Head, Link } from '@inertiajs/react';
import { useEffect, type ReactNode } from 'react';

interface HojaVidaLayoutProps {
    title: string;
    pdfFilename: string;
    headerTitle: string;
    oficina: string;
    codigo: string;
    tecnico: string;
    backHref: string;
    children: ReactNode;
}

export function formatDateDMY(iso?: string | null, fallback = 'N/A'): string {
    if (!iso) return fallback;
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
    if (match) {
        return `${match[3]}/${match[2]}/${match[1]}`;
    }
    return iso;
}

export function splitWorkLines(text?: string | null): string[] {
    if (!text) return [];
    return text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
}

const SHEET_CSS = `
    @page {
        size: A4 portrait;
        margin: 8mm;
    }
    .hv-root {
        font-family: Arial, Helvetica, sans-serif;
        font-size: 11px;
        color: #000000;
        background-color: #272525;
        min-height: 100vh;
        padding: 18px 10px 28px 10px;
        box-sizing: border-box;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }
    .hv-page {
        width: 210mm;
        min-height: 297mm;
        background: #ffffff;
        margin: 0 auto;
        padding: 10mm 15mm;
        box-shadow: 0 0 14px rgba(0, 0, 0, 0.35);
        box-sizing: border-box;
    }
    .hv-page table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 8px;
        table-layout: fixed;
    }
    .hv-page th,
    .hv-page td {
        border: 1px solid #000000;
        padding: 5px;
        vertical-align: middle;
        word-wrap: break-word;
        overflow-wrap: break-word;
        font-size: 11px;
        line-height: 1.3;
        color: #000000;
    }
    .hv-page th {
        font-weight: bold;
        text-align: center;
        background-color: #f4f4f4;
    }
    .hv-section-title {
        background-color: #d9d9d9;
        font-weight: bold;
        padding: 5px;
        border: 1px solid #000000;
        margin-top: 10px;
        margin-bottom: -1px;
        text-transform: uppercase;
        font-size: 10px;
        letter-spacing: 0.3px;
        color: #000000;
    }
    .hv-text-center {
        text-align: center;
    }
    .hv-page ul {
        margin: 0;
        padding-left: 15px;
    }
    .hv-page ul li {
        list-style-type: disc;
        margin-bottom: 2px;
    }
    .hv-toolbar-back {
        position: fixed;
        top: 10px;
        left: 12px;
        padding: 9px 16px;
        background: #334155;
        color: #ffffff;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        z-index: 1000;
        text-decoration: none;
        font-family: Arial, sans-serif;
        font-size: 12px;
        font-weight: bold;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }
    .hv-toolbar-back:hover {
        background: #1e293b;
    }
    .hv-btn-pdf {
        position: fixed;
        top: 10px;
        right: 138px;
        padding: 9px 18px;
        background: #dc3545;
        color: #ffffff;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        z-index: 1000;
        text-decoration: none;
        font-family: Arial, sans-serif;
        font-size: 12px;
        font-weight: bold;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }
    .hv-btn-pdf:hover {
        background: #bb2d3b;
    }
    .hv-btn-print {
        position: fixed;
        top: 10px;
        right: 12px;
        padding: 9px 18px;
        background: #007bff;
        color: #ffffff;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        z-index: 1000;
        font-family: Arial, sans-serif;
        font-size: 12px;
        font-weight: bold;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }
    .hv-btn-print:hover {
        background: #0b5ed7;
    }
    @media print {
        body {
            background: #ffffff !important;
        }
        .hv-no-print {
            display: none !important;
        }
        .hv-root {
            background: #ffffff !important;
            padding: 0 !important;
            min-height: auto !important;
        }
        .hv-page {
            width: 100% !important;
            min-height: auto !important;
            margin: 0 !important;
            padding: 4mm !important;
            box-shadow: none !important;
        }
    }
`;

export default function HojaVidaLayout({
    title,
    pdfFilename,
    headerTitle,
    oficina,
    codigo,
    tecnico,
    backHref,
    children,
}: HojaVidaLayoutProps) {
    const triggerPdfDownload = () => {
        const prevTitle = document.title;
        document.title = pdfFilename;
        window.print();
        window.setTimeout(() => {
            document.title = prevTitle;
        }, 600);
    };

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('print') === '1') {
            const timer = window.setTimeout(() => {
                const prevTitle = document.title;
                document.title = pdfFilename;
                window.print();
                window.setTimeout(() => {
                    document.title = prevTitle;
                }, 600);
            }, 250);
            return () => window.clearTimeout(timer);
        }
    }, [pdfFilename]);

    return (
        <div className="hv-root">
            <Head title={title} />
            <style>{SHEET_CSS}</style>

            <Link href={backHref} className="hv-toolbar-back hv-no-print">
                ← Volver
            </Link>
            <button type="button" onClick={triggerPdfDownload} className="hv-btn-pdf hv-no-print">
                📥 Descargar PDF
            </button>
            <button type="button" onClick={() => window.print()} className="hv-btn-print hv-no-print">
                🖨️ Imprimir
            </button>

            <div className="hv-page">
                {/* Encabezado institucional LOS ANDES */}
                <table>
                    <tbody>
                        <tr>
                            <td style={{ width: '20%', padding: '2px', textAlign: 'center' }}>
                                <img
                                    src="/logo.jpeg"
                                    alt="LOS ANDES"
                                    style={{
                                        width: '100%',
                                        maxWidth: '128px',
                                        height: 'auto',
                                        display: 'inline-block',
                                    }}
                                />
                            </td>
                            <td
                                style={{
                                    width: '55%',
                                    textAlign: 'center',
                                    fontSize: '13px',
                                    fontWeight: 'bold',
                                }}
                            >
                                {headerTitle}
                                <br />
                                <span style={{ fontSize: '14px', fontWeight: 'normal' }}>Oficina: {oficina}</span>
                            </td>
                            <td style={{ width: '8%', fontWeight: 'bold' }}>Código</td>
                            <td style={{ width: '17%', fontWeight: 'bold' }}>{codigo}</td>
                        </tr>
                    </tbody>
                </table>

                <table>
                    <tbody>
                        <tr>
                            <th style={{ width: '15%' }}>Realizado por</th>
                            <td style={{ width: '20%' }} className="hv-text-center">
                                {tecnico}
                            </td>
                            <th style={{ width: '15%' }}>Departamento</th>
                            <td style={{ width: '15%' }} className="hv-text-center">
                                TI
                            </td>
                            <td style={{ width: '35%' }} className="hv-text-center">
                                Versión: 1.0
                            </td>
                        </tr>
                    </tbody>
                </table>

                <table>
                    <tbody>
                        <tr>
                            <td style={{ width: '40%' }} className="hv-text-center">
                                Uso: Interno - Confidencial
                            </td>
                            <td style={{ width: '60%' }} className="hv-text-center">
                                UNIDAD DE INFRAESTRUCTURA COMUNICACIÓN Y SOPORTE
                            </td>
                        </tr>
                    </tbody>
                </table>

                {children}
            </div>
        </div>
    );
}
