import React, { useState, useMemo } from 'react';
import type { SavedQuotation, JobCard, DeliveryNote, TemplateOption, ProductOption } from '../types';

// --- Icons --- //
const SearchIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>);
const PreviewIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" /></svg>);
const JobCardIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>);
const DeliveryIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4h3a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2h3z" /></svg>);
const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>);
const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>);
const PrintIcon: React.FC<{ className?: string }> = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>);

interface ApprovedQuotationsPageProps {
    quotations: SavedQuotation[];
    jobCards: JobCard[];
    deliveryNotes: DeliveryNote[];
    templateOptions: TemplateOption[];
    productOptions: ProductOption[];
    onPreviewQuotation: (id: string) => void;
    onCreateJobCard: (quotationId: string) => JobCard;
    onCreateDeliveryNoteFromJobCard: (jobCard: JobCard) => DeliveryNote;
    isDarkTheme?: boolean;
}

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-600 text-green-100">
            {status}
        </span>
    );
};

const ActionModal: React.FC<{
    quotation: SavedQuotation;
    onClose: () => void;
    onPreviewQuotation: (id: string) => void;
    onCreateJobCard: (quotationId: string) => JobCard;
    onCreateDeliveryNoteFromJobCard: (jobCard: JobCard) => DeliveryNote;
    templateOptions: TemplateOption[];
    productOptions: ProductOption[];
    existingJobCard?: JobCard;
    existingDeliveryNote?: DeliveryNote;
    isDarkTheme?: boolean;
}> = ({ quotation, onClose, onPreviewQuotation, onCreateJobCard, onCreateDeliveryNoteFromJobCard, templateOptions, productOptions, existingJobCard, existingDeliveryNote, isDarkTheme = true }) => {
    const [activeView, setActiveView] = useState<'actions' | 'jobcard' | 'delivery'>('actions');
    const [currentJobCard, setCurrentJobCard] = useState<JobCard | null>(existingJobCard || null);
    const [currentDeliveryNote, setCurrentDeliveryNote] = useState<DeliveryNote | null>(existingDeliveryNote || null);

    const handleCreateJobCard = () => {
        if (!currentJobCard) {
            const newJobCard = onCreateJobCard(quotation.id);
            setCurrentJobCard(newJobCard);
        }
        setActiveView('jobcard');
    };

    const handleCreateDeliveryNote = () => {
        let jobCard = currentJobCard;
        if (!jobCard) {
            jobCard = onCreateJobCard(quotation.id);
            setCurrentJobCard(jobCard);
        }
        if (!currentDeliveryNote) {
            const newDeliveryNote = onCreateDeliveryNoteFromJobCard(jobCard);
            setCurrentDeliveryNote(newDeliveryNote);
        }
        setActiveView('delivery');
    };

    const handlePrint = () => {
        window.print();
    };

    const handleDownloadPDF = async () => {
        const html2canvas = (await import('html2canvas')).default;
        const jsPDF = (await import('jspdf')).default;
        
        const element = document.getElementById('preview-content');
        if (!element) return;

        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            allowTaint: true
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgWidth = 190;
        const pageHeight = 297;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;

        let position = 10;

        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft >= 0) {
            position = heightLeft - imgHeight + 10;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }

        const documentName = activeView === 'jobcard' 
            ? `JobCard_${currentJobCard?.jobNumber}_${quotation.clientDetails.name.replace(/\s+/g, '_')}.pdf`
            : `DeliveryNote_${currentDeliveryNote?.deliveryNumber}_${quotation.clientDetails.name.replace(/\s+/g, '_')}.pdf`;

        pdf.save(documentName);
    };

    const renderJobCardPreview = () => {
        if (!currentJobCard) return null;

        return (
            <div id="preview-content" className={`p-8 ${isDarkTheme ? 'bg-white text-black' : 'bg-white text-black'} print:p-4`}>
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-8 border-b-2 border-gray-800 pb-4">
                        <h1 className="text-3xl font-bold text-gray-800">JOB CARD</h1>
                        <p className="text-lg text-gray-600 mt-2">Production Specification</p>
                    </div>

                    {/* Job Details */}
                    <div className="grid grid-cols-2 gap-8 mb-6">
                        <div>
                            <h3 className="font-bold text-lg text-gray-800 mb-3">Job Information</h3>
                            <div className="space-y-2 text-sm">
                                <p><span className="font-semibold">Job Number:</span> {currentJobCard.jobNumber}</p>
                                <p><span className="font-semibold">Quotation:</span> {quotation.quotationNumber}</p>
                                <p><span className="font-semibold">Date Created:</span> {new Date(currentJobCard.createdAt).toLocaleDateString()}</p>
                                <p><span className="font-semibold">Status:</span> {currentJobCard.status}</p>
                            </div>
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-gray-800 mb-3">Client Details</h3>
                            <div className="space-y-2 text-sm">
                                <p><span className="font-semibold">Name:</span> {currentJobCard.clientDetails.name}</p>
                                <p><span className="font-semibold">Phone:</span> {currentJobCard.clientDetails.phone}</p>
                                <p><span className="font-semibold">Address:</span> {currentJobCard.clientDetails.address}</p>
                            </div>
                        </div>
                    </div>

                    {/* Items Table */}
                    <div className="mb-6">
                        <h3 className="font-bold text-lg text-gray-800 mb-3">Production Items</h3>
                        <table className="w-full border-collapse border border-gray-400 text-sm">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="border border-gray-400 p-2 text-left">Item Details</th>
                                    <th className="border border-gray-400 p-2 text-center">Dimensions</th>
                                    <th className="border border-gray-400 p-2 text-left">Materials & Motors</th>
                                    <th className="border border-gray-400 p-2 text-center">Qty</th>
                                    <th className="border border-gray-400 p-2 text-left">Remarks</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentJobCard.items.map((item, index) => {
                                    const template = templateOptions.find(t => t.id === item.templateId);
                                    const getProductName = (id: string) => productOptions.find(p => p.id === id)?.name || null;
                                    
                                    const fabricName = getProductName(item.fabricId);
                                    const sheerName = getProductName(item.sheerId);
                                    const liningName = getProductName(item.liningId);
                                    const frontMotorName = getProductName(item.frontMotorId);
                                    const backMotorName = getProductName(item.backMotorId);

                                    const materials = [];
                                    if (fabricName) materials.push(`Fabric: ${fabricName}`);
                                    if (sheerName) materials.push(`Sheer: ${sheerName}`);
                                    if (liningName) materials.push(`Lining: ${liningName}`);
                                    if (frontMotorName && frontMotorName !== 'None') materials.push(`Front Motor: ${frontMotorName}`);
                                    if (backMotorName && backMotorName !== 'None') materials.push(`Back Motor: ${backMotorName}`);
                                    
                                    return (
                                        <tr key={index}>
                                            <td className="border border-gray-400 p-2">
                                                <div>
                                                    <div className="font-semibold">Item {index + 1}: {item.room || `Window ${index + 1}`}</div>
                                                    <div className="text-xs text-gray-600 mt-1">{template?.name || item.templateId}</div>
                                                </div>
                                            </td>
                                            <td className="border border-gray-400 p-2 text-center">
                                                <div>
                                                    <div className="font-semibold">{item.width} × {item.height}</div>
                                                    <div className="text-xs text-gray-600">cm (W × H)</div>
                                                </div>
                                            </td>
                                            <td className="border border-gray-400 p-2">
                                                <div className="text-xs">
                                                    {materials.length > 0 ? materials.join(', ') : 'No materials specified'}
                                                </div>
                                            </td>
                                            <td className="border border-gray-400 p-2 text-center">
                                                <div className="font-semibold">{item.quantity}</div>
                                            </td>
                                            <td className="border border-gray-400 p-2 h-12"></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Production Checklist */}
                    <div className="mb-6">
                        <h3 className="font-bold text-lg text-gray-800 mb-3">Production Checklist</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="space-y-2">
                                <div className="flex items-center"><input type="checkbox" className="mr-2" /> Measurements Verified</div>
                                <div className="flex items-center"><input type="checkbox" className="mr-2" /> Materials Prepared</div>
                                <div className="flex items-center"><input type="checkbox" className="mr-2" /> Cutting Completed</div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center"><input type="checkbox" className="mr-2" /> Stitching Completed</div>
                                <div className="flex items-center"><input type="checkbox" className="mr-2" /> Quality Check</div>
                                <div className="flex items-center"><input type="checkbox" className="mr-2" /> Ready for Installation</div>
                            </div>
                        </div>
                    </div>

                    {/* Signatures */}
                    <div className="grid grid-cols-3 gap-8 mt-8 text-sm">
                        <div className="text-center">
                            <div className="border-b border-gray-400 mb-2 h-12"></div>
                            <p className="font-semibold">Production Manager</p>
                        </div>
                        <div className="text-center">
                            <div className="border-b border-gray-400 mb-2 h-12"></div>
                            <p className="font-semibold">Quality Control</p>
                        </div>
                        <div className="text-center">
                            <div className="border-b border-gray-400 mb-2 h-12"></div>
                            <p className="font-semibold">Date Completed</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderDeliveryPreview = () => {
        if (!currentDeliveryNote) return null;

        return (
            <div id="preview-content" className={`p-8 ${isDarkTheme ? 'bg-white text-black' : 'bg-white text-black'} print:p-4`}>
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-8 border-b-2 border-gray-800 pb-4">
                        <h1 className="text-3xl font-bold text-gray-800">DELIVERY NOTE</h1>
                        <p className="text-lg text-gray-600 mt-2">Delivery Tracking Document</p>
                    </div>

                    {/* Delivery Details */}
                    <div className="grid grid-cols-2 gap-8 mb-6">
                        <div>
                            <h3 className="font-bold text-lg text-gray-800 mb-3">Delivery Information</h3>
                            <div className="space-y-2 text-sm">
                                <p><span className="font-semibold">Delivery Number:</span> {currentDeliveryNote.deliveryNumber}</p>
                                <p><span className="font-semibold">Job Number:</span> {currentDeliveryNote.jobNumber}</p>
                                <p><span className="font-semibold">Delivery Date:</span> {new Date(currentDeliveryNote.deliveryDate).toLocaleDateString()}</p>
                                <p><span className="font-semibold">Status:</span> {currentDeliveryNote.status}</p>
                            </div>
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-gray-800 mb-3">Client Details</h3>
                            <div className="space-y-2 text-sm">
                                <p><span className="font-semibold">Name:</span> {currentDeliveryNote.clientDetails.name}</p>
                                <p><span className="font-semibold">Phone:</span> {currentDeliveryNote.clientDetails.phone}</p>
                                <p><span className="font-semibold">Address:</span> {currentDeliveryNote.clientDetails.address}</p>
                            </div>
                        </div>
                    </div>

                    {/* Items Table */}
                    <div className="mb-6">
                        <h3 className="font-bold text-lg text-gray-800 mb-3">Delivery Items</h3>
                        <table className="w-full border-collapse border border-gray-400 text-sm">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="border border-gray-400 p-2 text-left">Item Details</th>
                                    <th className="border border-gray-400 p-2 text-center">Dimensions</th>
                                    <th className="border border-gray-400 p-2 text-left">Materials & Motors</th>
                                    <th className="border border-gray-400 p-2 text-center">Qty</th>
                                    <th className="border border-gray-400 p-2 text-left">Remarks</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(() => {
                                    // Get the job card to access original item details
                                    const jobCard = currentJobCard;
                                    if (!jobCard) return null;
                                    
                                    return jobCard.items.map((item, index) => {
                                        const template = templateOptions.find(t => t.id === item.templateId);
                                        const getProductName = (id: string) => productOptions.find(p => p.id === id)?.name || null;
                                        
                                        const fabricName = getProductName(item.fabricId);
                                        const sheerName = getProductName(item.sheerId);
                                        const liningName = getProductName(item.liningId);
                                        const frontMotorName = getProductName(item.frontMotorId);
                                        const backMotorName = getProductName(item.backMotorId);

                                        const materials = [];
                                        if (fabricName) materials.push(`Fabric: ${fabricName}`);
                                        if (sheerName) materials.push(`Sheer: ${sheerName}`);
                                        if (liningName) materials.push(`Lining: ${liningName}`);
                                        if (frontMotorName && frontMotorName !== 'None') materials.push(`Front Motor: ${frontMotorName}`);
                                        if (backMotorName && backMotorName !== 'None') materials.push(`Back Motor: ${backMotorName}`);
                                        
                                        return (
                                            <tr key={index}>
                                                <td className="border border-gray-400 p-2">
                                                    <div>
                                                        <div className="font-semibold">Item {index + 1}: {item.room || `Window ${index + 1}`}</div>
                                                        <div className="text-xs text-gray-600 mt-1">{template?.name || item.templateId}</div>
                                                    </div>
                                                </td>
                                                <td className="border border-gray-400 p-2 text-center">
                                                    <div>
                                                        <div className="font-semibold">{item.width} × {item.height}</div>
                                                        <div className="text-xs text-gray-600">cm (W × H)</div>
                                                    </div>
                                                </td>
                                                <td className="border border-gray-400 p-2">
                                                    <div className="text-xs">
                                                        {materials.length > 0 ? materials.join(', ') : 'No materials specified'}
                                                    </div>
                                                </td>
                                                <td className="border border-gray-400 p-2 text-center">
                                                    <div className="font-semibold">{item.quantity}</div>
                                                </td>
                                                <td className="border border-gray-400 p-2 h-12"></td>
                                            </tr>
                                        );
                                    });
                                })()}
                            </tbody>
                        </table>
                    </div>

                    {/* Summary */}
                    <div className="mb-6">
                        <h3 className="font-bold text-lg text-gray-800 mb-3">Delivery Summary</h3>
                        <div className="grid grid-cols-1 gap-4 text-sm">
                            <div className="bg-gray-100 p-3 rounded">
                                <p className="font-semibold">Total Items: {currentJobCard?.items.reduce((sum, item) => sum + item.quantity, 0) || 0}</p>
                            </div>
                        </div>
                    </div>

                    {/* Signatures */}
                    <div className="grid grid-cols-2 gap-8 mt-8 text-sm">
                        <div className="text-center">
                            <div className="border-b border-gray-400 mb-2 h-12"></div>
                            <p className="font-semibold">Delivered By</p>
                            <p className="text-xs text-gray-600 mt-1">Date: ___________</p>
                        </div>
                        <div className="text-center">
                            <div className="border-b border-gray-400 mb-2 h-12"></div>
                            <p className="font-semibold">Received By</p>
                            <p className="text-xs text-gray-600 mt-1">Date: ___________</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <>
            {/* Print-only content */}
            <div className="hidden print:block">
                {activeView === 'jobcard' ? renderJobCardPreview() : renderDeliveryPreview()}
            </div>
            
            {/* Screen-only modal */}
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 print:hidden">
                <div className={`rounded-lg shadow-xl w-full max-w-6xl m-4 max-h-[95vh] overflow-hidden print:shadow-none print:max-w-none print:max-h-none print:m-0 print:rounded-none ${isDarkTheme ? 'bg-slate-800' : 'bg-white'}`}>
                    <div className={`flex justify-between items-center p-4 border-b print:hidden ${isDarkTheme ? 'border-slate-700' : 'border-gray-200'}`}>
                    <h3 className={`text-lg font-bold truncate ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                        {activeView === 'actions' ? `Actions: "${quotation.name}"` : 
                         activeView === 'jobcard' ? `Job Card Preview: ${currentJobCard?.jobNumber}` :
                         `Delivery Note Preview: ${currentDeliveryNote?.deliveryNumber}`}
                    </h3>
                    <div className="flex items-center gap-2">
                        {activeView !== 'actions' && (
                            <>
                                <button onClick={handlePrint} className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700" title="Print">
                                    <PrintIcon className="w-4 h-4" />
                                    <span className="hidden sm:inline">Print</span>
                                </button>
                                <button onClick={handleDownloadPDF} className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700" title="Download PDF">
                                    <DownloadIcon className="w-4 h-4" />
                                    <span className="hidden sm:inline">PDF</span>
                                </button>
                                <button onClick={() => setActiveView('actions')} className={`px-3 py-2 rounded-md ${isDarkTheme ? 'bg-slate-600 text-white hover:bg-slate-700' : 'bg-gray-500 text-white hover:bg-gray-600'}`}>
                                    Back
                                </button>
                            </>
                        )}
                        <button onClick={onClose} className={`${isDarkTheme ? 'text-slate-400 hover:text-white' : 'text-gray-400 hover:text-gray-600'}`}>
                            <CloseIcon className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className="overflow-y-auto print:overflow-visible print:max-h-none" style={{ maxHeight: 'calc(95vh - 80px)' }}>
                    {activeView === 'actions' ? (
                        <div className="p-6 space-y-6">
                            {/* Quotation Summary */}
                            <div className={`p-4 rounded-lg ${isDarkTheme ? 'bg-slate-700/50' : 'bg-gray-100'}`}>
                                <h4 className={`font-semibold mb-2 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>Quotation Details</h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className={`${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}><span className="font-medium">Number:</span> {quotation.quotationNumber}</p>
                                        <p className={`${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}><span className="font-medium">Client:</span> {quotation.clientDetails.name}</p>
                                    </div>
                                    <div>
                                        <p className={`${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}><span className="font-medium">Date:</span> {new Date(quotation.quotationDate).toLocaleDateString()}</p>
                                        <p className={`${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}><span className="font-medium">Total:</span> {quotation.grandTotal.toLocaleString('en-US', { style: 'currency', currency: 'BHD' })}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <button
                                    onClick={() => onPreviewQuotation(quotation.id)}
                                    className="flex items-center justify-center gap-3 p-6 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                                >
                                    <PreviewIcon className="w-8 h-8" />
                                    <div className="text-left">
                                        <div className="font-semibold">Preview Quotation</div>
                                        <div className="text-sm opacity-90">View original quotation</div>
                                    </div>
                                </button>

                                <button
                                    onClick={handleCreateJobCard}
                                    className="flex items-center justify-center gap-3 p-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    <JobCardIcon className="w-8 h-8" />
                                    <div className="text-left">
                                        <div className="font-semibold">Generate Job Card</div>
                                        <div className="text-sm opacity-90">{currentJobCard ? 'View existing' : 'Create new'}</div>
                                    </div>
                                </button>

                                <button
                                    onClick={handleCreateDeliveryNote}
                                    className="flex items-center justify-center gap-3 p-6 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                >
                                    <DeliveryIcon className="w-8 h-8" />
                                    <div className="text-left">
                                        <div className="font-semibold">Generate Delivery Note</div>
                                        <div className="text-sm opacity-90">{currentDeliveryNote ? 'View existing' : 'Create new'}</div>
                                    </div>
                                </button>
                            </div>

                            {/* Status Info */}
                            {(currentJobCard || currentDeliveryNote) && (
                                <div className={`p-4 rounded-lg ${isDarkTheme ? 'bg-slate-700/50' : 'bg-gray-100'}`}>
                                    <h4 className={`font-semibold mb-2 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>Generated Documents</h4>
                                    <div className="space-y-2 text-sm">
                                        {currentJobCard && (
                                            <p className={`${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                                ✅ Job Card: {currentJobCard.jobNumber} (Status: {currentJobCard.status})
                                            </p>
                                        )}
                                        {currentDeliveryNote && (
                                            <p className={`${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                                ✅ Delivery Note: {currentDeliveryNote.deliveryNumber} (Status: {currentDeliveryNote.status})
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : activeView === 'jobcard' ? (
                        renderJobCardPreview()
                    ) : (
                        renderDeliveryPreview()
                    )}
                </div>
            </div>
        </div>
        </>
    );
};

export const ApprovedQuotationsPage: React.FC<ApprovedQuotationsPageProps> = ({
    quotations,
    jobCards,
    deliveryNotes,
    templateOptions,
    productOptions,
    onPreviewQuotation,
    onCreateJobCard,
    onCreateDeliveryNoteFromJobCard,
    isDarkTheme = true
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedQuotation, setSelectedQuotation] = useState<SavedQuotation | null>(null);

    const approvedQuotations = useMemo(() => {
        return quotations
            .filter(q => !q.deletedAt && q.status === 'Approved')
            .sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());
    }, [quotations]);

    const filteredQuotations = useMemo(() => {
        if (!searchQuery.trim()) return approvedQuotations;

        const lowercasedQuery = searchQuery.toLowerCase();
        return approvedQuotations.filter(q =>
            q.name.toLowerCase().includes(lowercasedQuery) ||
            q.quotationNumber.toLowerCase().includes(lowercasedQuery) ||
            q.clientDetails.name.toLowerCase().includes(lowercasedQuery)
        );
    }, [approvedQuotations, searchQuery]);

    const getExistingJobCard = (quotationId: string) => {
        return jobCards.find(jc => jc.quotationId === quotationId);
    };

    const getExistingDeliveryNote = (quotationId: string) => {
        const jobCard = getExistingJobCard(quotationId);
        return jobCard ? deliveryNotes.find(dn => dn.jobCardId === jobCard.id) : undefined;
    };

    const handleOpenActions = (quotation: SavedQuotation) => {
        setSelectedQuotation(quotation);
    };

    const sharedThClass = `px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`;

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <h1 className={`text-3xl font-bold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>Orders</h1>
                
                <div className="relative w-full md:max-w-xs">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className={`h-5 w-5 ${isDarkTheme ? 'text-slate-400' : 'text-gray-400'}`} />
                    </div>
                    <input
                        type="text"
                        placeholder="Search orders..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`w-full rounded-lg shadow-sm pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            isDarkTheme
                                ? 'bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400'
                                : 'bg-white border border-gray-300 text-gray-900 placeholder-gray-500'
                        }`}
                    />
                </div>
            </div>

            {approvedQuotations.length === 0 ? (
                <div className={`text-center py-16 rounded-lg shadow-xl ${isDarkTheme ? 'bg-slate-800' : 'bg-white'}`}>
                    <svg className={`mx-auto h-12 w-12 ${isDarkTheme ? 'text-slate-500' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    </svg>
                    <h3 className={`mt-2 text-lg font-medium ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>No orders</h3>
                    <p className={`mt-1 text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>Quotations with 'Approved' status will appear here.</p>
                </div>
            ) : filteredQuotations.length === 0 ? (
                <div className={`text-center py-16 rounded-lg shadow-xl ${isDarkTheme ? 'bg-slate-800' : 'bg-white'}`}>
                    <SearchIcon className={`mx-auto h-12 w-12 ${isDarkTheme ? 'text-slate-500' : 'text-gray-400'}`} />
                    <h3 className={`mt-2 text-lg font-medium ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>No Results Found</h3>
                    <p className={`mt-1 text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>Your search for "{searchQuery}" did not match any orders.</p>
                </div>
            ) : (
                <div className={`${isDarkTheme ? 'bg-slate-800 shadow-slate-950/50' : 'bg-white shadow-gray-200/50'} shadow-2xl rounded-lg overflow-hidden`}>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-700">
                            <thead className={isDarkTheme ? 'bg-slate-800/50' : 'bg-gray-50'}>
                                <tr>
                                    <th scope="col" className={sharedThClass}>Quotation Name</th>
                                    <th scope="col" className={sharedThClass}>Quotation #</th>
                                    <th scope="col" className={sharedThClass}>Date</th>
                                    <th scope="col" className={sharedThClass}>Client Name</th>
                                    <th scope="col" className={sharedThClass}>Status</th>
                                    <th scope="col" className={sharedThClass}>Grand Total</th>
                                    <th scope="col" className={sharedThClass}>Documents</th>
                                    <th scope="col" className={`${sharedThClass} text-right`}>Actions</th>
                                </tr>
                            </thead>
                            <tbody className={`${isDarkTheme ? 'bg-slate-800 divide-slate-700' : 'bg-white divide-gray-200'} divide-y`}>
                                {filteredQuotations.map(q => {
                                    const existingJobCard = getExistingJobCard(q.id);
                                    const existingDeliveryNote = getExistingDeliveryNote(q.id);
                                    
                                    return (
                                        <tr key={q.id} className={`${isDarkTheme ? 'hover:bg-slate-700/40' : 'hover:bg-gray-50'} transition-colors`}>
                                            <td className={`px-4 py-3 whitespace-nowrap text-sm font-medium ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>{q.name}</td>
                                            <td className={`px-4 py-3 whitespace-nowrap text-sm ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>{q.quotationNumber}</td>
                                            <td className={`px-4 py-3 whitespace-nowrap text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>{new Date(q.quotationDate + 'T00:00:00').toLocaleDateString()}</td>
                                            <td className={`px-4 py-3 whitespace-nowrap text-sm ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>{q.clientDetails.name || 'N/A'}</td>
                                            <td className={`px-4 py-3 whitespace-nowrap text-sm ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                                <StatusBadge status={q.status} />
                                            </td>
                                            <td className={`px-4 py-3 whitespace-nowrap text-sm font-semibold ${isDarkTheme ? 'text-blue-400' : 'text-blue-600'}`}>
                                                {q.grandTotal.toLocaleString('en-US', { style: 'currency', currency: 'BHD' })}
                                            </td>
                                            <td className={`px-4 py-3 whitespace-nowrap text-xs ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                                                <div className="space-y-1">
                                                    {existingJobCard && <div className="text-green-600">✅ Job Card</div>}
                                                    {existingDeliveryNote && <div className="text-blue-600">✅ Delivery Note</div>}
                                                    {!existingJobCard && !existingDeliveryNote && <div className="text-slate-500">No documents</div>}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-right">
                                                <button
                                                    onClick={() => handleOpenActions(q)}
                                                    className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
                                                >
                                                    Actions
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {selectedQuotation && (
                <ActionModal
                    quotation={selectedQuotation}
                    onClose={() => setSelectedQuotation(null)}
                    onPreviewQuotation={onPreviewQuotation}
                    onCreateJobCard={onCreateJobCard}
                    onCreateDeliveryNoteFromJobCard={onCreateDeliveryNoteFromJobCard}
                    templateOptions={templateOptions}
                    productOptions={productOptions}
                    existingJobCard={getExistingJobCard(selectedQuotation.id)}
                    existingDeliveryNote={getExistingDeliveryNote(selectedQuotation.id)}
                    isDarkTheme={isDarkTheme}
                />
            )}
        </div>
    );
};
