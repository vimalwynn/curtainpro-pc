import React, { useMemo, useState, useRef, useCallback } from 'react';
import type { QuotationItem, TemplateOption, ProductOption, SavedQuotation, AppSettings, Designer } from '../types';
import ConsolidatedPriceEditor from './ConsolidatedPriceEditor';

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

const PriceIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
);

interface QuotationPreviewProps {
    quotation: SavedQuotation;
    calculateAmount: (item: QuotationItem) => number;
    calculateActualAmount: (item: QuotationItem) => number;
    productOptions: ProductOption[];
    templateOptions: TemplateOption[];
    settings: AppSettings;
    designers: Designer[];
    onClose: () => void;
    showInternalDetails?: boolean; // Flag to show/hide internal details like commission
}

export const QuotationPreview: React.FC<QuotationPreviewProps> = ({
    quotation, calculateAmount, calculateActualAmount, productOptions, templateOptions, settings, designers, onClose, showInternalDetails = true
}) => {
    console.log('QuotationPreview component loaded');
    
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const [columnWidths, setColumnWidths] = useState([40, 15, 25, 8, 12]); // Percentages for each column
    const [isResizing, setIsResizing] = useState(false);
    const [resizingColumn, setResizingColumn] = useState<number | null>(null);
    const [isPriceEditorOpen, setIsPriceEditorOpen] = useState(false);
    const [consolidatedPrices, setConsolidatedPrices] = useState<{ [productId: string]: { newPrice: number; category: string } }>({});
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
        items, clientDetails, taxPercent,
        quotationNumber, quotationDate, name: quotationName
    } = quotation;

    const { companyDetails, termsAndConditions, scopeOfWork, paymentTerms, specialNotes } = settings;

    const processedTermsAndConditions = useMemo(() => {
        const totalWindows = items.reduce((sum, item) => sum + item.quantity, 0);

        const tier = settings.deliveryEstimateTiers.find(t =>
            totalWindows >= t.minWindows && totalWindows <= t.maxWindows
        );

        const deliveryEstimate = tier ? tier.timeframe : 'Contact for details';

        return termsAndConditions.replace('{delivery_estimate}', deliveryEstimate);
    }, [items, termsAndConditions, settings.deliveryEstimateTiers]);

    // Custom price calculation function with consolidated pricing and designer commission
    const calculateCustomAmount = useCallback((item: QuotationItem, index: number) => {
        const hasConsolidatedPricing = Object.keys(consolidatedPrices).length > 0;
        
        let baseAmount = 0;
        
        if (!hasConsolidatedPricing) {
            // No custom pricing, use original calculation
            baseAmount = calculateActualAmount(item);
        } else {
            // Apply consolidated pricing to the calculation
            const template = templateOptions.find(t => t.id === item.templateId);
            if (!template) return 0;

            let totalCost = 0;
            const widthM = item.width / 100;
            const heightM = item.height / 100;
            const areaSqM = widthM * heightM;

            const getProduct = (id: string) => productOptions.find(p => p.id === id && p.id !== 'none');
            const getCustomPrice = (product: any) => {
                if (!product) return 0;
                const customPricing = consolidatedPrices[product.id];
                return customPricing ? customPricing.newPrice : (product.discountPrice || product.price || 0);
            };

            // --- Material Costs with Custom Pricing ---
            const fabricProd = getProduct(item.fabricId);
            if (fabricProd) {
                if (template.calculationType === 'square-meter' || fabricProd.category === 'Blinds') {
                    totalCost += areaSqM * getCustomPrice(fabricProd);
                } else {
                    const fabricWidthM = fabricProd.fabricWidth || 1.4;
                    const panels = Math.ceil((widthM * item.fullnessFront) / fabricWidthM);
                    totalCost += panels * (heightM + 0.25) * getCustomPrice(fabricProd);
                }
            }

            const sheerProd = getProduct(item.sheerId);
            if (sheerProd) {
                const fabricWidthM = sheerProd.fabricWidth || 2.8;
                const panels = Math.ceil((widthM * item.fullnessBack) / fabricWidthM);
                totalCost += panels * (heightM + 0.25) * getCustomPrice(sheerProd);
            }

            const liningProd = getProduct(item.liningId);
            if (liningProd) {
                const fabricWidthM = liningProd.fabricWidth || 1.4;
                const panels = Math.ceil((widthM * item.fullnessFront) / fabricWidthM);
                totalCost += panels * (heightM + 0.25) * getCustomPrice(liningProd);
            }

            // --- Motor Costs with Custom Pricing ---
            const frontMotorProd = getProduct(item.frontMotorId);
            if (frontMotorProd) totalCost += getCustomPrice(frontMotorProd);

            const backMotorProd = getProduct(item.backMotorId);
            if (backMotorProd) totalCost += getCustomPrice(backMotorProd);

            // --- Accessory Costs with Custom Pricing ---
            const accessoryIds = [...(template.defaultFrontAccessoryIds || []), ...(template.defaultBackAccessoryIds || [])];
            accessoryIds.forEach(accId => {
                const accProd = getProduct(accId);
                if (accProd) {
                    if (accProd.unit === 'per-meter') {
                        totalCost += getCustomPrice(accProd) * widthM;
                    } else {
                        totalCost += getCustomPrice(accProd);
                    }
                }
            });

            // --- Fixing Costs (no custom pricing for fixing) ---
            if (template.fixingPricePerSqM) totalCost += areaSqM * template.fixingPricePerSqM;

            baseAmount = totalCost * item.quantity;
        }

        // Add designer commission to individual item amount (percentage commission only)
        if (quotation.designerId && showInternalDetails) {
            const designer = designers.find(d => d.id === quotation.designerId);
            if (designer && designer.commissionType === 'percentage') {
                const commissionAmount = (baseAmount * designer.commissionRate) / 100;
                baseAmount += commissionAmount;
            }
        }

        return baseAmount;
    }, [consolidatedPrices, calculateActualAmount, templateOptions, productOptions, quotation.designerId, designers, showInternalDetails]);

    // Recalculate totals with custom pricing
    const customTotals = useMemo(() => {
        const hasCustomPricing = Object.keys(consolidatedPrices).length > 0;
        
        // Calculate subtotal using custom pricing with individual item commission
        const actualTotal = items.reduce((acc, item, index) => acc + calculateCustomAmount(item, index), 0);
        
        // Calculate additional commission for non-percentage types
        let additionalCommission = 0;
        if (quotation.designerId && designers.length > 0) {
            const designer = designers.find(d => d.id === quotation.designerId);
            if (designer) {
                switch (designer.commissionType) {
                    case 'fixed-per-quotation':
                        additionalCommission = designer.fixedAmount || 0;
                        break;
                    case 'fixed-per-item':
                        additionalCommission = items.length * (designer.fixedAmount || 0);
                        break;
                    case 'percentage':
                        // Already included in individual item calculations
                        additionalCommission = 0;
                        break;
                }
            }
        }
        
        const commissionToInclude = showInternalDetails ? additionalCommission : 0;
        const subtotalWithCommission = actualTotal + commissionToInclude;

        // Calculate discount based on saved quotation's discount type and amount (applied to subtotal with commission)
        let discount = 0;
        if (quotation.discountType === 'fixed' && quotation.discountAmount !== undefined) {
            discount = Math.min(quotation.discountAmount, subtotalWithCommission);
        } else {
            discount = (subtotalWithCommission * quotation.discountPercent) / 100;
        }

        const subAfterDiscount = subtotalWithCommission - discount;
        const tax = (subAfterDiscount * taxPercent) / 100;
        const beforeRoundOff = subAfterDiscount + tax;
        
        // Apply round off if enabled in the quotation
        let finalTotal = beforeRoundOff;
        let roundOff = 0;
        
        const enableRoundOff = quotation.enableRoundOff !== undefined ? quotation.enableRoundOff : settings.enableRoundOff;
        const roundOffType = quotation.roundOffType || settings.roundOffType;
        const roundOffValue = quotation.roundOffValue !== undefined ? quotation.roundOffValue : settings.roundOffValue;
        
        if (enableRoundOff && roundOffType && roundOffValue > 0) {
            switch (roundOffType) {
                case 'up':
                    finalTotal = Math.ceil(beforeRoundOff / roundOffValue) * roundOffValue;
                    break;
                case 'down':
                    finalTotal = Math.floor(beforeRoundOff / roundOffValue) * roundOffValue;
                    break;
                case 'nearest':
                default:
                    finalTotal = Math.round(beforeRoundOff / roundOffValue) * roundOffValue;
                    break;
            }
            roundOff = finalTotal - beforeRoundOff;
        }

        return {
            subtotal: subtotalWithCommission,
            discountAmount: discount,
            commissionAmount: additionalCommission,
            taxAmount: tax,
            grandTotal: finalTotal,
            roundOffAmount: roundOff,
        };
    }, [items, taxPercent, quotation.discountPercent, quotation.discountAmount, quotation.discountType, quotation.designerId, designers, quotation.enableRoundOff, quotation.roundOffType, quotation.roundOffValue, settings.enableRoundOff, settings.roundOffType, settings.roundOffValue, showInternalDetails, calculateCustomAmount, consolidatedPrices]);

    // Helper to find names from IDs
    const getProductName = (id: string) => productOptions.find(p => p.id === id)?.name || null;
    const getTemplateName = (id: string) => templateOptions.find(t => t.id === id)?.name || 'N/A';

    const formatCurrency = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'BHD', minimumFractionDigits: 3, maximumFractionDigits: 3 });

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

            pdf.save(`Quotation-${quotation.quotationNumber}.pdf`);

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
                    <h2 className="text-xl font-bold">Quotation Preview</h2>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setColumnWidths([40, 15, 25, 8, 12])}
                            className="flex items-center gap-2 px-3 py-2 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-400 transition-colors text-sm"
                        >
                            Reset Columns
                        </button>
                        <button
                            onClick={() => setIsPriceEditorOpen(true)}
                            className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-colors text-sm"
                        >
                            <PriceIcon className="w-4 h-4" />
                            Edit Product Prices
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
                    {/* Prestige Header */}
                    <header className="flex justify-between items-start pb-8 border-b-2 border-slate-800">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-800">{companyDetails.name}</h1>
                            <p className="text-slate-500 mt-1">{companyDetails.address}</p>
                            <p className="text-slate-500">{companyDetails.phone}</p>
                        </div>
                        <div className="text-right">
                            <h2 className="text-3xl font-bold text-slate-400 tracking-widest uppercase">Quotation</h2>
                            <p className="text-slate-500 mt-1">
                                <span className="font-semibold text-slate-600">Quotation #:</span> {quotationNumber}
                            </p>
                            <p className="text-slate-500">
                                <span className="font-semibold text-slate-600">Date:</span> {new Date(quotationDate + 'T00:00:00').toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                        </div>
                    </header>

                    {/* Client Details */}
                    <section className="mt-8">
                        <h3 className="text-sm font-semibold uppercase text-slate-400 tracking-wider">Prepared For</h3>
                        <div className="mt-2 text-slate-800">
                            <p className="text-lg font-bold">{clientDetails.name}</p>
                            <p className="text-slate-600">{clientDetails.address}</p>
                            <p className="text-slate-600">{clientDetails.phone}</p>
                        </div>
                    </section>

                    {/* Designer Details */}
                    {quotation.designerId && (() => {
                        const designer = designers.find(d => d.id === quotation.designerId);
                        return designer ? (
                            <section className="mt-6">
                                <h3 className="text-sm font-semibold uppercase text-slate-400 tracking-wider">Designer</h3>
                                <div className="mt-2 text-slate-800">
                                    <p className="text-lg font-bold">{designer.name}</p>
                                    {designer.contact && <p className="text-slate-600">{designer.contact}</p>}
                                </div>
                            </section>
                        ) : null;
                    })()}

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
                                </colgroup>
                                <thead>
                                    <tr className="bg-slate-800 text-white">
                                        <th className="border border-slate-300 px-3 py-3 text-left text-sm font-semibold relative">
                                            Item Details
                                            <div
                                                className="resize-handle no-print"
                                                onMouseDown={(e) => handleMouseDown(e, 0)}
                                                title="Drag to resize column"
                                            >
                                                <div className="absolute right-1 top-1/2 transform -translate-y-1/2 w-1 h-4 bg-gray-400 opacity-50"></div>
                                            </div>
                                        </th>
                                        <th className="border border-slate-300 px-3 py-3 text-center text-sm font-semibold relative">
                                            Dimensions
                                            <div
                                                className="resize-handle no-print"
                                                onMouseDown={(e) => handleMouseDown(e, 1)}
                                                title="Drag to resize column"
                                            >
                                                <div className="absolute right-1 top-1/2 transform -translate-y-1/2 w-1 h-4 bg-gray-400 opacity-50"></div>
                                            </div>
                                        </th>
                                        <th className="border border-slate-300 px-3 py-3 text-center text-sm font-semibold relative">
                                            Materials
                                            <div
                                                className="resize-handle no-print"
                                                onMouseDown={(e) => handleMouseDown(e, 2)}
                                                title="Drag to resize column"
                                            >
                                                <div className="absolute right-1 top-1/2 transform -translate-y-1/2 w-1 h-4 bg-gray-400 opacity-50"></div>
                                            </div>
                                        </th>
                                        <th className="border border-slate-300 px-3 py-3 text-center text-sm font-semibold relative">
                                            Qty
                                            <div
                                                className="resize-handle no-print"
                                                onMouseDown={(e) => handleMouseDown(e, 3)}
                                                title="Drag to resize column"
                                            >
                                                <div className="absolute right-1 top-1/2 transform -translate-y-1/2 w-1 h-4 bg-gray-400 opacity-50"></div>
                                            </div>
                                        </th>
                                        <th className="border border-slate-300 px-3 py-3 text-right text-sm font-semibold">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((item, index) => {
                                        const fabricName = getProductName(item.fabricId);
                                        const sheerName = getProductName(item.sheerId);
                                        const liningName = getProductName(item.liningId);
                                        const frontMotorName = getProductName(item.frontMotorId);
                                        const backMotorName = getProductName(item.backMotorId);

                                        return (
                                            <tr key={item.id} className={index % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                                                {/* Item Details Column */}
                                                <td className="border border-slate-300 px-3 py-4 align-top">
                                                    <div>
                                                        <h4 className="font-bold text-slate-800 text-sm">
                                                            Item {index + 1}: {item.room || `Window ${index + 1}`}
                                                        </h4>
                                                        <p className="text-slate-600 text-xs mt-1">{getTemplateName(item.templateId)}</p>
                                                    </div>
                                                </td>

                                                {/* Dimensions Column */}
                                                <td className="border border-slate-300 px-3 py-4 text-center align-top">
                                                    <div className="text-sm">
                                                        <div className="font-semibold text-slate-800">{item.width} × {item.height}</div>
                                                        <div className="text-xs text-slate-600">cm (W × H)</div>
                                                    </div>
                                                </td>

                                                {/* Materials & Motors Column */}
                                                <td className="border border-slate-300 px-3 py-4 align-top">
                                                    <div className="text-xs text-slate-600">
                                                        {(() => {
                                                            const items = [];
                                                            if (fabricName) items.push(`Fabric: ${fabricName}`);
                                                            if (sheerName) items.push(`Sheer: ${sheerName}`);
                                                            if (liningName) items.push(`Lining: ${liningName}`);
                                                            // Only show motors if they are selected (not null, undefined, or "None")
                                                            if (frontMotorName && frontMotorName !== 'None') items.push(`Front Motor: ${frontMotorName}`);
                                                            if (backMotorName && backMotorName !== 'None') items.push(`Back Motor: ${backMotorName}`);

                                                            if (items.length === 0) {
                                                                return <span className="text-slate-400 italic">No materials or motors</span>;
                                                            }

                                                            return items.join(', ');
                                                        })()}
                                                    </div>
                                                </td>

                                                {/* Quantity Column */}
                                                <td className="border border-slate-300 px-3 py-4 text-center align-top">
                                                    <div className="font-semibold text-slate-800 text-sm">{item.quantity}</div>
                                                </td>

                                                {/* Amount Column - NOW INCLUDES COMMISSION IN EACH ROW */}
                                                <td className="border border-slate-300 px-3 py-4 text-right align-top">
                                                    <div className="font-bold text-slate-800 text-sm">
                                                        {formatCurrency(calculateCustomAmount(item, index))}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Financials & Terms Section */}
                    <section className="mt-10 grid grid-cols-1 md:grid-cols-5 gap-8 break-inside-avoid">
                        <div className="md:col-span-3 text-sm text-slate-600 space-y-6">
                            <div>
                                <h5 className="font-semibold text-slate-800 mb-2">Scope of Work</h5>
                                <p>{scopeOfWork}</p>
                            </div>
                            <div>
                                <h5 className="font-semibold text-slate-800 mb-2">Terms & Conditions</h5>
                                <pre className="whitespace-pre-wrap font-sans">{processedTermsAndConditions}</pre>
                            </div>
                            <div>
                                <h5 className="font-semibold text-slate-800 mb-2">Payment Terms</h5>
                                <p>{paymentTerms}</p>
                            </div>
                            {specialNotes && specialNotes.trim() && (
                                <div className="border-2 border-red-200 bg-red-50 p-4 rounded-lg">
                                    <h5 className="font-bold text-red-700 mb-2">⚠️ Special Notes</h5>
                                    <pre className="whitespace-pre-wrap font-sans text-red-600 font-medium">{specialNotes.trim()}</pre>
                                </div>
                            )}
                        </div>

                        <div className="md:col-span-2 space-y-3">
                            <div className="flex justify-between text-slate-600">
                                <span>Subtotal</span>
                                <span>{formatCurrency(customTotals.subtotal)}</span>
                            </div>
                            {customTotals.discountAmount > 0 && (
                                <div className="flex justify-between text-slate-600">
                                    <span>Discount</span>
                                    <span>-{formatCurrency(customTotals.discountAmount)}</span>
                                </div>
                            )}
                            {showInternalDetails && customTotals.commissionAmount > 0 && (
                                <>
                                    <div className="flex justify-between text-slate-600">
                                        <span>Additional Commission</span>
                                        <span>{formatCurrency(customTotals.commissionAmount)}</span>
                                    </div>
                                    {(() => {
                                        // Show commission breakdown for understanding
                                        if (quotation.designerId) {
                                            const designer = designers.find(d => d.id === quotation.designerId);
                                            if (designer) {
                                                let breakdownText = '';
                                                if (designer.commissionType === 'percentage') {
                                                    breakdownText = `Note: ${designer.commissionRate}% commission already included in item prices above`;
                                                } else if (designer.commissionType === 'fixed-per-quotation') {
                                                    breakdownText = `${designer.name}: Fixed commission per quotation`;
                                                } else if (designer.commissionType === 'fixed-per-item') {
                                                    breakdownText = `${designer.name}: ${formatCurrency(designer.fixedAmount || 0)} × ${items.length} items`;
                                                }
                                                
                                                if (breakdownText) {
                                                    return (
                                                        <div className="text-xs text-slate-500 italic px-1 -mt-1">
                                                            • {breakdownText}
                                                        </div>
                                                    );
                                                }
                                            }
                                        }
                                        return null;
                                    })()}
                                </>
                            )}
                            <div className="flex justify-between text-slate-600 border-t border-slate-200 pt-3">
                                <span>Taxable Amount</span>
                                <span>{formatCurrency(customTotals.subtotal - customTotals.discountAmount)}</span>
                            </div>
                            <div className="flex justify-between text-slate-600">
                                <span>VAT ({taxPercent}%)</span>
                                <span>{formatCurrency(customTotals.taxAmount)}</span>
                            </div>
                            {customTotals.roundOffAmount !== 0 && (
                                <div className="flex justify-between text-slate-600">
                                    <span>Round Off</span>
                                    <span>{customTotals.roundOffAmount >= 0 ? '+' : ''}{formatCurrency(customTotals.roundOffAmount)}</span>
                                </div>
                            )}
                            <div className="!mt-4 pt-3 border-t-2 border-slate-800 flex justify-between font-bold text-xl text-slate-800">
                                <span>Grand Total</span>
                                <span>{formatCurrency(customTotals.grandTotal)}</span>
                            </div>
                        </div>
                    </section>

                    {/* Signature Section */}
                    <section className="mt-16 border-t border-slate-200 pt-8 flex justify-between text-sm break-inside-avoid">
                        <div className="w-1/2 pr-4">
                            <p className="font-semibold text-slate-800">For {companyDetails.name}</p>
                            <div className="mt-12 border-b border-slate-400"></div>
                            <p className="mt-2 text-slate-600">{companyDetails.contactPerson}</p>
                        </div>
                        <div className="w-1/2 pl-4">
                            <p className="font-semibold text-slate-800">Customer Acceptance</p>
                            <div className="mt-12 border-b border-slate-400"></div>
                            <p className="mt-2 text-slate-600">Signature</p>
                        </div>
                    </section>

                    {/* Footer */}
                    <footer className="text-center text-xs text-slate-400 mt-12 pt-4 border-t border-slate-200">
                        <p>This quotation is valid for 30 days. All prices are in BHD.</p>
                        <p>Thank you for your business!</p>
                    </footer>
                </div>
            </div>

            {/* Item-wise Price Editor Modal */}
            <ConsolidatedPriceEditor
                isOpen={isPriceEditorOpen}
                onClose={() => setIsPriceEditorOpen(false)}
                quotationItems={items}
                productOptions={productOptions}
                templateOptions={templateOptions}
                calculateActualAmount={calculateActualAmount}
                onPricesUpdate={(consolidatedPricesUpdate) => {
                    setConsolidatedPrices(consolidatedPricesUpdate);
                }}
                settings={settings}
                quotationNumber={quotation.quotationNumber}
                clientName={quotation.clientDetails.name}
            />
        </div>
    );
};
