import React, { useMemo, useState, useRef, useCallback } from 'react';
import type { DeliveryNote, AppSettings } from '../types';

// Declarations for CDN libraries
declare const html2canvas: any;
declare const jspdf: any;

const PrintIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v6a2 2 0 002 2h12a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" clipRule="evenodd" />
    </svg>
);

const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

interface DeliveryNotePreviewProps {
    deliveryNote: DeliveryNote;
    settings: AppSettings;
    onClose: () => void;
    onUpdateDeliveryNote?: (deliveryNote: DeliveryNote) => void;
}

export const DeliveryNotePreview: React.FC<DeliveryNotePreviewProps> = ({
    deliveryNote, settings, onClose, onUpdateDeliveryNote
}) => {
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const [columnWidths, setColumnWidths] = useState([20, 25, 8, 8, 8, 31]); // Percentages for each column
    const [isResizing, setIsResizing] = useState(false);
    const [resizingColumn, setResizingColumn] = useState<number | null>(null);
    const [itemRemarks, setItemRemarks] = useState<{ [itemId: string]: string }>(() => {
        const initialRemarks: { [itemId: string]: string } = {};
        deliveryNote.items.forEach(item => {
            initialRemarks[item.itemId] = item.notes || '';
        });
        return initialRemarks;
    });
    const tableRef = useRef<HTMLTableElement>(null);
    const startXRef = useRef<number>(0);
    const startWidthsRef = useRef<number[]>([]);

    const handleMouseDown = useCallback((e: React.MouseEvent, columnIndex: number) => {
        e.preventDefault();
        setIsResizing(true);
        setResizingColumn(columnIndex);
        startXRef.current = e.clientX;
        startWidthsRef.current = [...columnWidths];
    }, [columnWidths]);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!isResizing || resizingColumn === null || !tableRef.current) return;

        const deltaX = e.clientX - startXRef.current;
        const tableWidth = tableRef.current.offsetWidth;
        const deltaPercent = (deltaX / tableWidth) * 100;

        const newWidths = [...startWidthsRef.current];

        // Adjust current column and next column
        if (resizingColumn < newWidths.length - 1) {
            const minWidth = 5; // Minimum 5% width
            const maxDelta = Math.min(
                newWidths[resizingColumn + 1] - minWidth,
                100 - newWidths[resizingColumn] - minWidth
            );
            const clampedDelta = Math.max(-newWidths[resizingColumn] + minWidth, Math.min(deltaPercent, maxDelta));

            newWidths[resizingColumn] += clampedDelta;
            newWidths[resizingColumn + 1] -= clampedDelta;

            setColumnWidths(newWidths);
        }
    }, [isResizing, resizingColumn]);

    const handleMouseUp = useCallback(() => {
        setIsResizing(false);
        setResizingColumn(null);
    }, []);

    // Set up event listeners when resizing starts
    React.useEffect(() => {
        if (isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);

            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isResizing, handleMouseMove, handleMouseUp]);

    const { 
        deliveryNumber, 
        jobNumber, 
        clientDetails, 
        items, 
        deliveryDate, 
        deliveredBy, 
        receivedBy,
        status,
        notes,
        vehicleNumber,
        driverContact,
        estimatedDeliveryTime,
        actualDeliveryTime
    } = deliveryNote;
    
    const { companyDetails } = settings;

    const handleRemarkChange = (itemId: string, remark: string) => {
        setItemRemarks(prev => ({
            ...prev,
            [itemId]: remark
        }));
    };

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalDelivered = items.reduce((sum, item) => sum + item.delivered, 0);
    const totalPending = items.reduce((sum, item) => sum + item.pending, 0);

    const handleDownloadPdf = async () => {
        const input = document.getElementById('printable-area');
        if (!input) return;

        setIsGeneratingPdf(true);

        try {
            const canvas = await html2canvas(input, {
                scale: 2,
                logging: false,
                useCORS: true,
                backgroundColor: '#ffffff',
            });

            const imgData = canvas.toDataURL('image/png');
            const { jsPDF } = jspdf;

            const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
            const pageHeight = pdf.internal.pageSize.getHeight();
            const pageWidth = pdf.internal.pageSize.getWidth();
            const margin = 10;
            const usableHeight = pageHeight - margin * 2;
            const usableWidth = pageWidth - margin * 2;

            const imgHeight = (canvas.height * usableWidth) / canvas.width;

            let heightLeft = imgHeight;
            let position = 0;

            pdf.addImage(imgData, 'PNG', margin, margin, usableWidth, imgHeight);
            heightLeft -= usableHeight;

            while (heightLeft > 0) {
                position -= usableHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', margin, position + margin, usableWidth, imgHeight);
                heightLeft -= usableHeight;
            }

            pdf.save(`Delivery-Note-${deliveryNote.deliveryNumber}.pdf`);

        } catch (error) {
            console.error("Error generating PDF:", error);
            alert("An error occurred while generating the PDF. Please try again.");
        } finally {
            setIsGeneratingPdf(false);
        }
    };

    return (
        <div className="preview-modal-container">
            <style>{`
                .resize-handle {
                    position: absolute;
                    top: 0;
                    right: -4px;
                    width: 8px;
                    height: 100%;
                    cursor: col-resize;
                    z-index: 10;
                    background-color: transparent;
                    border-right: 2px solid transparent;
                    transition: all 0.2s ease;
                }
                
                .resize-handle:hover {
                    background-color: rgba(59, 130, 246, 0.3);
                    border-right-color: rgba(59, 130, 246, 0.8);
                }
                
                .resizing {
                    user-select: none;
                    cursor: col-resize;
                }
                
                .resizing * {
                    user-select: none !important;
                }
                
                @media print {
                    .resize-handle {
                        display: none !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>
            <div className="preview-modal-overlay" onClick={onClose}></div>
            <div className={`preview-modal-content ${isResizing ? 'resizing' : ''}`}>
                <header className="no-print flex justify-between items-center mb-4 pb-4 border-b">
                    <h2 className="text-xl font-bold">Delivery Note Preview</h2>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setColumnWidths([20, 25, 8, 8, 8, 31])}
                            className="flex items-center gap-2 px-3 py-2 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-400 transition-colors text-sm"
                        >
                            Reset Columns
                        </button>
                        <button
                            onClick={handleDownloadPdf}
                            disabled={isGeneratingPdf}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 disabled:bg-green-800 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-green-400 transition-colors"
                        >
                            <DownloadIcon className="w-5 h-5" />
                            {isGeneratingPdf ? 'Generating...' : 'Download PDF'}
                        </button>
                        <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-colors">
                            <PrintIcon className="w-5 h-5" />
                            Print
                        </button>
                        <button onClick={onClose} className="flex items-center gap-2 px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg shadow-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 transition-colors">
                            <CloseIcon className="w-5 h-5" />
                            Close
                        </button>
                    </div>
                </header>

                <div className="text-black bg-white font-sans text-sm p-4 sm:p-8 md:p-10" id="printable-area" style={{ fontFamily: "'Inter', sans-serif" }}>
                    {/* Header */}
                    <header className="flex justify-between items-start pb-8 border-b-2 border-slate-800">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-800">{companyDetails.name}</h1>
                            <p className="text-slate-500 mt-1">{companyDetails.address}</p>
                            <p className="text-slate-500">{companyDetails.phone}</p>
                        </div>
                        <div className="text-right">
                            <h2 className="text-3xl font-bold text-slate-400 tracking-widest uppercase">Delivery Note</h2>
                            <p className="text-slate-500 mt-1">
                                <span className="font-semibold text-slate-600">Delivery #:</span> {deliveryNumber}
                            </p>
                            <p className="text-slate-500">
                                <span className="font-semibold text-slate-600">Job #:</span> {jobNumber}
                            </p>
                            <p className="text-slate-500">
                                <span className="font-semibold text-slate-600">Status:</span> {status}
                            </p>
                        </div>
                    </header>

                    {/* Client and Delivery Details */}
                    <section className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <h3 className="text-sm font-semibold uppercase text-slate-400 tracking-wider">Delivery To</h3>
                            <div className="mt-2 text-slate-800">
                                <p className="text-lg font-bold">{clientDetails.name}</p>
                                <p className="text-slate-600">{clientDetails.address}</p>
                                <p className="text-slate-600">{clientDetails.phone}</p>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold uppercase text-slate-400 tracking-wider">Delivery Details</h3>
                            <div className="mt-2 space-y-1 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-slate-600">Delivery Date:</span>
                                    <span className="font-semibold text-slate-800">{new Date(deliveryDate).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-600">Delivered By:</span>
                                    <span className="font-semibold text-slate-800">{deliveredBy}</span>
                                </div>
                                {vehicleNumber && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">Vehicle:</span>
                                        <span className="font-semibold text-slate-800">{vehicleNumber}</span>
                                    </div>
                                )}
                                {driverContact && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">Driver Contact:</span>
                                        <span className="font-semibold text-slate-800">{driverContact}</span>
                                    </div>
                                )}
                                {estimatedDeliveryTime && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">Est. Time:</span>
                                        <span className="font-semibold text-slate-800">{estimatedDeliveryTime}</span>
                                    </div>
                                )}
                                {actualDeliveryTime && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">Actual Time:</span>
                                        <span className="font-semibold text-slate-800">{actualDeliveryTime}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Items Table Section */}
                    <section className="mt-10">
                        <div className="overflow-x-auto">
                            <table ref={tableRef} className="w-full border-collapse">
                                <colgroup>
                                    <col style={{ width: `${columnWidths[0]}%` }} />
                                    <col style={{ width: `${columnWidths[1]}%` }} />
                                    <col style={{ width: `${columnWidths[2]}%` }} />
                                    <col style={{ width: `${columnWidths[3]}%` }} />
                                    <col style={{ width: `${columnWidths[4]}%` }} />
                                    <col style={{ width: `${columnWidths[5]}%` }} />
                                </colgroup>
                                <thead>
                                    <tr className="bg-slate-800 text-white">
                                        <th className="border border-slate-300 px-3 py-3 text-left text-sm font-semibold relative">
                                            Room
                                            <div
                                                className="resize-handle no-print"
                                                onMouseDown={(e) => handleMouseDown(e, 0)}
                                                title="Drag to resize column"
                                            >
                                                <div className="absolute right-1 top-1/2 transform -translate-y-1/2 w-1 h-4 bg-gray-400 opacity-50"></div>
                                            </div>
                                        </th>
                                        <th className="border border-slate-300 px-3 py-3 text-left text-sm font-semibold relative">
                                            Description
                                            <div
                                                className="resize-handle no-print"
                                                onMouseDown={(e) => handleMouseDown(e, 1)}
                                                title="Drag to resize column"
                                            >
                                                <div className="absolute right-1 top-1/2 transform -translate-y-1/2 w-1 h-4 bg-gray-400 opacity-50"></div>
                                            </div>
                                        </th>
                                        <th className="border border-slate-300 px-3 py-3 text-center text-sm font-semibold relative">
                                            Total
                                            <div
                                                className="resize-handle no-print"
                                                onMouseDown={(e) => handleMouseDown(e, 2)}
                                                title="Drag to resize column"
                                            >
                                                <div className="absolute right-1 top-1/2 transform -translate-y-1/2 w-1 h-4 bg-gray-400 opacity-50"></div>
                                            </div>
                                        </th>
                                        <th className="border border-slate-300 px-3 py-3 text-center text-sm font-semibold relative">
                                            Delivered
                                            <div
                                                className="resize-handle no-print"
                                                onMouseDown={(e) => handleMouseDown(e, 3)}
                                                title="Drag to resize column"
                                            >
                                                <div className="absolute right-1 top-1/2 transform -translate-y-1/2 w-1 h-4 bg-gray-400 opacity-50"></div>
                                            </div>
                                        </th>
                                        <th className="border border-slate-300 px-3 py-3 text-center text-sm font-semibold relative">
                                            Pending
                                            <div
                                                className="resize-handle no-print"
                                                onMouseDown={(e) => handleMouseDown(e, 4)}
                                                title="Drag to resize column"
                                            >
                                                <div className="absolute right-1 top-1/2 transform -translate-y-1/2 w-1 h-4 bg-gray-400 opacity-50"></div>
                                            </div>
                                        </th>
                                        <th className="border border-slate-300 px-3 py-3 text-left text-sm font-semibold">Remarks</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((item, index) => (
                                        <tr key={item.itemId} className={index % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                                            {/* Room Column */}
                                            <td className="border border-slate-300 px-3 py-4 align-top">
                                                <div className="font-semibold text-slate-800 text-sm">{item.room}</div>
                                            </td>

                                            {/* Description Column */}
                                            <td className="border border-slate-300 px-3 py-4 align-top">
                                                <div className="text-sm text-slate-700">{item.description}</div>
                                            </td>

                                            {/* Total Quantity Column */}
                                            <td className="border border-slate-300 px-3 py-4 text-center align-top">
                                                <div className="font-semibold text-slate-800 text-sm">{item.quantity}</div>
                                            </td>

                                            {/* Delivered Column */}
                                            <td className="border border-slate-300 px-3 py-4 text-center align-top">
                                                <div className={`font-semibold text-sm ${item.delivered === item.quantity ? 'text-green-600' : 'text-orange-600'}`}>
                                                    {item.delivered}
                                                </div>
                                            </td>

                                            {/* Pending Column */}
                                            <td className="border border-slate-300 px-3 py-4 text-center align-top">
                                                <div className={`font-semibold text-sm ${item.pending === 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                    {item.pending}
                                                </div>
                                            </td>

                                            {/* Remarks Column */}
                                            <td className="border border-slate-300 px-3 py-4 align-top">
                                                <textarea
                                                    value={itemRemarks[item.itemId] || ''}
                                                    onChange={(e) => handleRemarkChange(item.itemId, e.target.value)}
                                                    placeholder="Delivery notes..."
                                                    className="w-full min-h-[60px] p-2 text-xs border border-slate-200 rounded resize-none focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                                    rows={3}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                    {/* Summary Row */}
                                    <tr className="bg-slate-100 font-semibold">
                                        <td colSpan={2} className="border border-slate-300 px-3 py-3 text-right text-slate-800">
                                            <strong>TOTAL:</strong>
                                        </td>
                                        <td className="border border-slate-300 px-3 py-3 text-center text-slate-800">
                                            <strong>{totalItems}</strong>
                                        </td>
                                        <td className="border border-slate-300 px-3 py-3 text-center text-green-600">
                                            <strong>{totalDelivered}</strong>
                                        </td>
                                        <td className="border border-slate-300 px-3 py-3 text-center text-red-600">
                                            <strong>{totalPending}</strong>
                                        </td>
                                        <td className="border border-slate-300 px-3 py-3"></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Delivery Notes Section */}
                    {notes && (
                        <section className="mt-10">
                            <h3 className="text-sm font-semibold uppercase text-slate-400 tracking-wider mb-4">Delivery Notes</h3>
                            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                                <p className="text-slate-700 whitespace-pre-wrap">{notes}</p>
                            </div>
                        </section>
                    )}

                    {/* Delivery Instructions */}
                    <section className="mt-10 break-inside-avoid">
                        <h3 className="text-sm font-semibold uppercase text-slate-400 tracking-wider mb-4">Delivery Instructions</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600">
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border border-slate-400 rounded"></div>
                                    <span>Items checked before loading</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border border-slate-400 rounded"></div>
                                    <span>All items securely packed</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border border-slate-400 rounded"></div>
                                    <span>Customer contacted before delivery</span>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border border-slate-400 rounded"></div>
                                    <span>Delivery location confirmed</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border border-slate-400 rounded"></div>
                                    <span>Items delivered in good condition</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border border-slate-400 rounded"></div>
                                    <span>Customer signature obtained</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Signature Section */}
                    <section className="mt-16 border-t border-slate-200 pt-8 flex justify-between text-sm break-inside-avoid">
                        <div className="w-1/3 pr-4">
                            <p className="font-semibold text-slate-800">Delivered By</p>
                            <p className="text-slate-600 mb-8">{deliveredBy}</p>
                            <div className="border-b border-slate-400"></div>
                            <p className="mt-2 text-slate-600">Signature & Date</p>
                        </div>
                        <div className="w-1/3 px-4">
                            <p className="font-semibold text-slate-800">Received By</p>
                            <p className="text-slate-600 mb-8">{receivedBy || 'Customer Name'}</p>
                            <div className="border-b border-slate-400"></div>
                            <p className="mt-2 text-slate-600">Signature & Date</p>
                        </div>
                        <div className="w-1/3 pl-4">
                            <p className="font-semibold text-slate-800">Company Representative</p>
                            <p className="text-slate-600 mb-8">{companyDetails.contactPerson}</p>
                            <div className="border-b border-slate-400"></div>
                            <p className="mt-2 text-slate-600">Signature & Date</p>
                        </div>
                    </section>

                    {/* Footer */}
                    <footer className="text-center text-xs text-slate-400 mt-12 pt-4 border-t border-slate-200">
                        <p>This delivery note serves as proof of delivery. Please retain for your records.</p>
                        <p>For any delivery issues, contact: {companyDetails.phone}</p>
                    </footer>
                </div>
            </div>
        </div>
    );
};
