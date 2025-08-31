import React, { useState } from 'react';
import type { SavedQuotation, JobCard, DeliveryNote, DeliveryNoteItem, ProductOption, TemplateOption, AppSettings } from '../types';
import { JobCardPreview } from './JobCardPreview';
import { DeliveryNotePreview } from './DeliveryNotePreview';

const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
);

const DocumentIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

const TruckIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
    </svg>
);

const PrintIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v6a2 2 0 002 2h12a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" clipRule="evenodd" />
</svg>
);

const EyeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
);

interface ApprovedQuotationWorkflowProps {
    quotation: SavedQuotation;
    existingJobCard?: JobCard;
    existingDeliveryNote?: DeliveryNote;
    productOptions: ProductOption[];
    templateOptions: TemplateOption[];
    settings: AppSettings;
    onCreateJobCard: (quotationId: string) => JobCard;
    onCreateDeliveryNote: (jobCard: JobCard) => DeliveryNote;
    onClose: () => void;
    isDarkTheme?: boolean;
}

export const ApprovedQuotationWorkflow: React.FC<ApprovedQuotationWorkflowProps> = ({
    quotation,
    existingJobCard,
    existingDeliveryNote,
    productOptions,
    templateOptions,
    settings,
    onCreateJobCard,
    onCreateDeliveryNote,
    onClose,
    isDarkTheme = true
}) => {
    const [jobCard, setJobCard] = useState<JobCard | null>(existingJobCard || null);
    const [deliveryNote, setDeliveryNote] = useState<DeliveryNote | null>(existingDeliveryNote || null);
    const [previewJobCard, setPreviewJobCard] = useState<JobCard | null>(null);
    const [previewDeliveryNote, setPreviewDeliveryNote] = useState<DeliveryNote | null>(null);

    const handleCreateJobCard = () => {
        const newJobCard = onCreateJobCard(quotation.id);
        setJobCard(newJobCard);
    };

    const handleCreateDeliveryNote = () => {
        if (jobCard) {
            const newDeliveryNote = onCreateDeliveryNote(jobCard);
            setDeliveryNote(newDeliveryNote);
        }
    };

    const generateDeliveryNumber = (): string => {
        const year = new Date().getFullYear();
        const nextNumber = 1; // This should be calculated properly in the real implementation
        return `DN${year}-${nextNumber.toString().padStart(3, '0')}`;
    };

    const createDeliveryNoteFromJobCard = (jobCard: JobCard): DeliveryNote => {
        const deliveryItems: DeliveryNoteItem[] = jobCard.items.map(item => ({
            itemId: item.id,
            room: item.room,
            description: `${templateOptions.find(t => t.id === item.templateId)?.name || item.templateId} - ${item.width}cm x ${item.height}cm`,
            quantity: item.quantity,
            delivered: item.quantity,
            pending: 0,
            notes: ''
        }));

        return {
            id: `delivery-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
            deliveryNumber: generateDeliveryNumber(),
            jobCardId: jobCard.id,
            jobNumber: jobCard.jobNumber,
            clientDetails: jobCard.clientDetails,
            items: deliveryItems,
            deliveryDate: new Date().toISOString().split('T')[0],
            deliveredBy: '',
            status: 'Prepared',
            notes: '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    };

    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[60]">
                <div className={`rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto ${isDarkTheme ? 'bg-slate-800' : 'bg-white'}`}>
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className={`text-2xl font-bold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                Quotation Approved! 🎉
                            </h2>
                            <p className={`mt-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-600'}`}>
                                {quotation.quotationNumber} - {quotation.clientDetails.name}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className={`${isDarkTheme ? 'text-slate-400 hover:text-white' : 'text-gray-400 hover:text-gray-600'} transition-colors`}
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <div className={`rounded-lg p-4 mb-6 ${isDarkTheme ? 'bg-green-900/30 border border-green-700/50' : 'bg-green-50 border border-green-200'}`}>
                        <div className="flex items-center gap-2 mb-2">
                            <CheckIcon className="w-5 h-5 text-green-500" />
                            <h3 className={`font-semibold ${isDarkTheme ? 'text-green-300' : 'text-green-700'}`}>
                                Next Steps
                            </h3>
                        </div>
                        <p className={`text-sm ${isDarkTheme ? 'text-green-200' : 'text-green-600'}`}>
                            Create production documents and delivery notes for this approved quotation.
                        </p>
                    </div>

                    {/* Job Card Section */}
                    <div className={`rounded-lg border p-6 mb-6 ${isDarkTheme ? 'bg-slate-700/50 border-slate-600' : 'bg-gray-50 border-gray-200'}`}>
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <DocumentIcon className={`w-6 h-6 ${isDarkTheme ? 'text-blue-400' : 'text-blue-600'}`} />
                                <div>
                                    <h3 className={`text-lg font-semibold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                        Job Card
                                    </h3>
                                    <p className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                                        Production planning and tracking
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {jobCard ? (
                                    <CheckIcon className="w-5 h-5 text-green-500" />
                                ) : (
                                    <div className={`w-5 h-5 border-2 rounded ${isDarkTheme ? 'border-slate-500' : 'border-gray-300'}`}></div>
                                )}
                                <span className={`text-sm font-medium ${jobCard ? 'text-green-500' : (isDarkTheme ? 'text-slate-400' : 'text-gray-500')}`}>
                                    {jobCard ? 'Created' : 'Pending'}
                                </span>
                            </div>
                        </div>

                        {jobCard ? (
                            <div className="space-y-3">
                                <div className={`p-3 rounded border ${isDarkTheme ? 'bg-slate-800/50 border-slate-600' : 'bg-white border-gray-200'}`}>
                                    <p className={`font-medium ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                        {jobCard.jobNumber}
                                    </p>
                                    <p className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                                        Created: {new Date(jobCard.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setPreviewJobCard(jobCard)}
                                        className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                                    >
                                        <EyeIcon className="w-4 h-4" />
                                        Preview
                                    </button>
                                    <button
                                        onClick={() => {
                                            setPreviewJobCard(jobCard);
                                            setTimeout(() => window.print(), 100);
                                        }}
                                        className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                                    >
                                        <PrintIcon className="w-4 h-4" />
                                        Print
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={handleCreateJobCard}
                                className="w-full py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Create Job Card
                            </button>
                        )}
                    </div>

                    {/* Delivery Note Section */}
                    <div className={`rounded-lg border p-6 mb-6 ${isDarkTheme ? 'bg-slate-700/50 border-slate-600' : 'bg-gray-50 border-gray-200'}`}>
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <TruckIcon className={`w-6 h-6 ${isDarkTheme ? 'text-orange-400' : 'text-orange-600'}`} />
                                <div>
                                    <h3 className={`text-lg font-semibold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                        Delivery Note
                                    </h3>
                                    <p className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                                        Delivery tracking and confirmation
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {deliveryNote ? (
                                    <CheckIcon className="w-5 h-5 text-green-500" />
                                ) : (
                                    <div className={`w-5 h-5 border-2 rounded ${isDarkTheme ? 'border-slate-500' : 'border-gray-300'}`}></div>
                                )}
                                <span className={`text-sm font-medium ${deliveryNote ? 'text-green-500' : (isDarkTheme ? 'text-slate-400' : 'text-gray-500')}`}>
                                    {deliveryNote ? 'Created' : 'Pending'}
                                </span>
                            </div>
                        </div>

                        {deliveryNote ? (
                            <div className="space-y-3">
                                <div className={`p-3 rounded border ${isDarkTheme ? 'bg-slate-800/50 border-slate-600' : 'bg-white border-gray-200'}`}>
                                    <p className={`font-medium ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                        {deliveryNote.deliveryNumber}
                                    </p>
                                    <p className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                                        Created: {new Date(deliveryNote.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setPreviewDeliveryNote(deliveryNote)}
                                        className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                                    >
                                        <EyeIcon className="w-4 h-4" />
                                        Preview
                                    </button>
                                    <button
                                        onClick={() => {
                                            setPreviewDeliveryNote(deliveryNote);
                                            setTimeout(() => window.print(), 100);
                                        }}
                                        className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                                    >
                                        <PrintIcon className="w-4 h-4" />
                                        Print
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={handleCreateDeliveryNote}
                                disabled={!jobCard}
                                className={`w-full py-3 font-medium rounded-lg transition-colors ${
                                    jobCard 
                                        ? 'bg-orange-600 text-white hover:bg-orange-700' 
                                        : `${isDarkTheme ? 'bg-slate-600 text-slate-400' : 'bg-gray-300 text-gray-500'} cursor-not-allowed`
                                }`}
                            >
                                {jobCard ? 'Create Delivery Note' : 'Create Job Card First'}
                            </button>
                        )}
                    </div>

                    {/* Quick Actions */}
                    {jobCard && deliveryNote && (
                        <div className={`rounded-lg border p-4 ${isDarkTheme ? 'bg-green-900/20 border-green-700/50' : 'bg-green-50 border-green-200'}`}>
                            <h4 className={`font-medium mb-3 ${isDarkTheme ? 'text-green-300' : 'text-green-700'}`}>
                                Quick Actions
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => {
                                        setPreviewJobCard(jobCard);
                                        setTimeout(() => window.print(), 100);
                                    }}
                                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors"
                                >
                                    <PrintIcon className="w-4 h-4" />
                                    Print Job Card
                                </button>
                                <button
                                    onClick={() => {
                                        setPreviewDeliveryNote(deliveryNote);
                                        setTimeout(() => window.print(), 100);
                                    }}
                                    className="flex items-center gap-2 px-3 py-2 bg-orange-600 text-white rounded text-sm hover:bg-orange-700 transition-colors"
                                >
                                    <PrintIcon className="w-4 h-4" />
                                    Print Delivery Note
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Close Button */}
                    <div className="flex justify-end mt-6">
                        <button
                            onClick={onClose}
                            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                                isDarkTheme 
                                    ? 'bg-slate-600 text-white hover:bg-slate-700' 
                                    : 'bg-gray-600 text-white hover:bg-gray-700'
                            }`}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>

            {/* Preview Modals */}
            {previewJobCard && (
                <JobCardPreview
                    jobCard={previewJobCard}
                    productOptions={productOptions}
                    templateOptions={templateOptions}
                    settings={settings}
                    onClose={() => setPreviewJobCard(null)}
                />
            )}

            {previewDeliveryNote && (
                <DeliveryNotePreview
                    deliveryNote={previewDeliveryNote}
                    settings={settings}
                    onClose={() => setPreviewDeliveryNote(null)}
                />
            )}
        </>
    );
};
