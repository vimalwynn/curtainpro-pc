import React, { useState, useEffect } from 'react';
import type { AppSettings, DeliveryEstimateTier, StitchingConfig, SelectOption } from '../types';
import { useUpdater } from '../hooks/useUpdater';

// Text casing utility functions
const toProperCase = (str: string): string => {
    return str.split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
};

const toTitleCase = (str: string): string => {
    return str.toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
};

const formatPhoneNumber = (str: string): string => {
    // Remove any non-digit characters except spaces, commas, and basic formatting
    return str.replace(/[^\d\s,+()-]/g, '').trim();
};

const toUpperCase = (str: string): string => {
    return str.toUpperCase();
};

const sharedInputClass = (isDarkTheme: boolean) => {
    return `w-full border rounded-md shadow-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${isDarkTheme
            ? 'bg-slate-700/50 border-slate-600 text-white placeholder-slate-400'
            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
        }`;
};

const sharedCardClass = (isDarkTheme: boolean) => {
    return `rounded-lg p-6 shadow-xl ${isDarkTheme 
        ? 'bg-slate-800 shadow-slate-950/50' 
        : 'bg-white shadow-blue-100/20 border border-gray-100'
    }`;
};

const sharedHeadingClass = (isDarkTheme: boolean) => {
    return `text-xl font-bold mb-4 ${isDarkTheme ? 'text-white' : 'text-gray-800'}`;
};

const sharedDescriptionClass = (isDarkTheme: boolean) => {
    return `text-sm mb-6 ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`;
};

const sharedLabelClass = (isDarkTheme: boolean) => {
    return `block text-sm font-medium mb-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`;
};

const sharedSubLabelClass = (isDarkTheme: boolean) => {
    return `block text-xs font-medium mb-1 ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`;
};

const sharedHelpTextClass = (isDarkTheme: boolean) => {
    return `text-xs mt-1 ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`;
};

// --- Icons --- //
const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
);
const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);
const RefreshIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M20 20v-5h-5M4 4l5 5M20 20l-5-5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h5v5M20 20h-5v-5" />
    </svg>
);
const PlusIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>;
const TrashIcon: React.FC<{ className?: string }> = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>;
const UpdateIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
);


interface SettingsPageProps {
    settings: AppSettings;
    onSettingsChange: (newSettings: AppSettings) => void;
    onExport: () => void;
    onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onReset: () => void;
    onResetColumnWidths: () => void;
    isDarkTheme?: boolean;
}

const TABS = [
    { id: 'general', name: 'General' },
    { id: 'defaults', name: 'Defaults & Options' },
    { id: 'document', name: 'Quotation Document' },
    { id: 'application', name: 'Application' },
    { id: 'updates', name: 'Updates' },
];

export const SettingsPage: React.FC<SettingsPageProps> = ({ settings, onSettingsChange, onExport, onImport, onReset, onResetColumnWidths, isDarkTheme = true }) => {

    const [localSettings, setLocalSettings] = useState(settings);
    const [activeTab, setActiveTab] = useState('general');
    const { updateInfo, checkForUpdates, installUpdate } = useUpdater();

    useEffect(() => {
        setLocalSettings(settings);
    }, [settings]);

    const handleCompanyChange = (field: keyof AppSettings['companyDetails'], value: string) => {
        let formattedValue = value;

        // Apply proper casing based on field type
        if (field === 'name') {
            formattedValue = toUpperCase(value); // Company names are usually uppercase
        } else if (field === 'address') {
            formattedValue = toProperCase(value);
        } else if (field === 'contactPerson') {
            formattedValue = toProperCase(value);
        }
        // Phone numbers keep original formatting for flexibility

        setLocalSettings(prev => ({
            ...prev,
            companyDetails: { ...prev.companyDetails, [field]: formattedValue }
        }));
    };

    const handleNumericChange = (field: keyof AppSettings, value: string) => {
        setLocalSettings(prev => ({
            ...prev,
            [field]: Number(value) || 0
        }));
    };

    const handleTierChange = (id: string, field: keyof Omit<DeliveryEstimateTier, 'id'>, value: string | number) => {
        setLocalSettings(prev => ({
            ...prev,
            deliveryEstimateTiers: prev.deliveryEstimateTiers.map(tier =>
                tier.id === id ? { ...tier, [field]: field === 'timeframe' ? value : Number(value) || 0 } : tier
            )
        }));
    };

    const handleAddTier = () => {
        const newTier: DeliveryEstimateTier = {
            id: `tier-${Date.now()}`,
            minWindows: (localSettings.deliveryEstimateTiers[localSettings.deliveryEstimateTiers.length - 1]?.maxWindows || 0) + 1,
            maxWindows: (localSettings.deliveryEstimateTiers[localSettings.deliveryEstimateTiers.length - 1]?.maxWindows || 0) + 5,
            timeframe: ''
        };
        setLocalSettings(prev => ({
            ...prev,
            deliveryEstimateTiers: [...prev.deliveryEstimateTiers, newTier]
        }));
    };

    const handleRemoveTier = (id: string) => {
        setLocalSettings(prev => ({
            ...prev,
            deliveryEstimateTiers: prev.deliveryEstimateTiers.filter(tier => tier.id !== id)
        }));
    };

    // Stitching tier management functions
    const handleStitchingConfigChange = (field: keyof StitchingConfig, value: number) => {
        setLocalSettings(prev => ({
            ...prev,
            stitchingConfig: { 
                thresholdHeight: 350,
                extraChargePerPanel: 75,
                ...prev.stitchingConfig,
                [field]: value 
            }
        }));
    };

    const handleRoomNameChange = (roomId: string, newName: string) => {
        const formattedName = toProperCase(newName);
        setLocalSettings(prev => ({
            ...prev,
            roomOptions: prev.roomOptions.map(room =>
                room.id === roomId ? { ...room, name: formattedName } : room
            )
        }));
    }; const handleAddRoom = () => {
        const newRoom: SelectOption = {
            id: `room-${Date.now()}`,
            name: ''
        };
        setLocalSettings(prev => ({
            ...prev,
            roomOptions: [...prev.roomOptions, newRoom]
        }));
    };

    const handleRemoveRoom = (id: string) => {
        setLocalSettings(prev => ({
            ...prev,
            roomOptions: prev.roomOptions.filter(room => room.id !== id)
        }));
    };


    const handleSave = () => {
        // Filter out empty room names before saving
        const cleanedSettings = {
            ...localSettings,
            roomOptions: localSettings.roomOptions.filter(room => room.name.trim() !== '')
        };
        onSettingsChange(cleanedSettings);
        alert("Settings have been saved!");
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'general':
                return (
                    <div className="space-y-6">
                        <div className={sharedCardClass(isDarkTheme)}>
                            <h2 className={sharedHeadingClass(isDarkTheme)}>Company Details</h2>
                            <p className={sharedDescriptionClass(isDarkTheme)}>This information will be used as the default 'From' address on new quotations.</p>
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="companyName" className={sharedLabelClass(isDarkTheme)}>Company Name</label>
                                    <input
                                        id="companyName"
                                        type="text"
                                        value={localSettings.companyDetails.name}
                                        onChange={e => handleCompanyChange('name', toTitleCase(e.target.value))}
                                        onBlur={e => handleCompanyChange('name', toTitleCase(e.target.value))}
                                        onPaste={e => {
                                            setTimeout(() => {
                                                const pastedValue = e.currentTarget.value;
                                                handleCompanyChange('name', toTitleCase(pastedValue));
                                            }, 0);
                                        }}
                                        className={sharedInputClass(isDarkTheme)}
                                        placeholder="Your Company Name"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="companyAddress" className={sharedLabelClass(isDarkTheme)}>Address</label>
                                    <input
                                        id="companyAddress"
                                        type="text"
                                        value={localSettings.companyDetails.address}
                                        onChange={e => handleCompanyChange('address', toProperCase(e.target.value))}
                                        onBlur={e => handleCompanyChange('address', toProperCase(e.target.value))}
                                        onPaste={e => {
                                            setTimeout(() => {
                                                const pastedValue = e.currentTarget.value;
                                                handleCompanyChange('address', toProperCase(pastedValue));
                                            }, 0);
                                        }}
                                        className={sharedInputClass(isDarkTheme)}
                                        placeholder="123 Main Street, City"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="companyPhone" className={sharedLabelClass(isDarkTheme)}>Phone Number</label>
                                    <input
                                        id="companyPhone"
                                        type="text"
                                        value={localSettings.companyDetails.phone}
                                        onChange={e => handleCompanyChange('phone', formatPhoneNumber(e.target.value))}
                                        onBlur={e => handleCompanyChange('phone', formatPhoneNumber(e.target.value))}
                                        onPaste={e => {
                                            setTimeout(() => {
                                                const pastedValue = e.currentTarget.value;
                                                handleCompanyChange('phone', formatPhoneNumber(pastedValue));
                                            }, 0);
                                        }}
                                        className={sharedInputClass(isDarkTheme)}
                                        placeholder="Tel: xxx, WhatsApp: xxx"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="contactPerson" className={sharedLabelClass(isDarkTheme)}>Contact Person (for signature)</label>
                                    <input
                                        id="contactPerson"
                                        type="text"
                                        value={localSettings.companyDetails.contactPerson}
                                        onChange={e => handleCompanyChange('contactPerson', toProperCase(e.target.value))}
                                        onBlur={e => handleCompanyChange('contactPerson', toProperCase(e.target.value))}
                                        onPaste={e => {
                                            setTimeout(() => {
                                                const pastedValue = e.currentTarget.value;
                                                handleCompanyChange('contactPerson', toProperCase(pastedValue));
                                            }, 0);
                                        }}
                                        className={sharedInputClass(isDarkTheme)}
                                        placeholder="e.g., John Doe"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className={sharedCardClass(isDarkTheme)}>
                            <h2 className={sharedHeadingClass(isDarkTheme)}>Financial Defaults</h2>
                            <p className={sharedDescriptionClass(isDarkTheme)}>Set the default discount and tax percentages for new quotations, and configure round off settings.</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="defaultDiscount" className={sharedLabelClass(isDarkTheme)}>Default Discount (%)</label>
                                    <input id="defaultDiscount" type="number" value={localSettings.defaultDiscountPercent} onChange={e => handleNumericChange('defaultDiscountPercent', e.target.value)} className={sharedInputClass(isDarkTheme)} min="0" />
                                </div>
                                <div>
                                    <label htmlFor="defaultTax" className={sharedLabelClass(isDarkTheme)}>Default Tax (%)</label>
                                    <input id="defaultTax" type="number" value={localSettings.defaultTaxPercent} onChange={e => handleNumericChange('defaultTaxPercent', e.target.value)} className={sharedInputClass(isDarkTheme)} min="0" />
                                </div>
                                <div>
                                    <label htmlFor="defaultExpiration" className={sharedLabelClass(isDarkTheme)}>Default Expiration (Days)</label>
                                    <input
                                        id="defaultExpiration"
                                        type="number"
                                        value={localSettings.defaultExpirationDays}
                                        onChange={e => handleNumericChange('defaultExpirationDays', e.target.value)}
                                        className={sharedInputClass(isDarkTheme)}
                                        min="0"
                                        placeholder="Days until quotation expires"
                                    />
                                    <p className={sharedHelpTextClass(isDarkTheme)}>Number of days from quotation date when it expires (0 = no expiration)</p>
                                </div>
                                <div>
                                    <label className={sharedLabelClass(isDarkTheme)}>Round Off Settings</label>
                                    <div className="space-y-3">
                                        <div className="flex items-center">
                                            <input
                                                id="enableRoundOff"
                                                type="checkbox"
                                                checked={localSettings.enableRoundOff}
                                                onChange={e => setLocalSettings(prev => ({ ...prev, enableRoundOff: e.target.checked }))}
                                                className={`w-4 h-4 text-blue-600 rounded focus:ring-blue-500 focus:ring-2 ${isDarkTheme ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-300'}`}
                                            />
                                            <label htmlFor="enableRoundOff" className={`ml-2 text-sm ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>Enable Round Off</label>
                                        </div>
                                        {localSettings.enableRoundOff && (
                                            <div className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <label htmlFor="roundOffType" className={sharedSubLabelClass(isDarkTheme)}>Round Off Type</label>
                                                    <select
                                                        id="roundOffType"
                                                        value={localSettings.roundOffType}
                                                        onChange={e => setLocalSettings(prev => ({ ...prev, roundOffType: e.target.value as 'up' | 'down' | 'nearest' }))}
                                                        className={sharedInputClass(isDarkTheme)}
                                                    >
                                                        <option value="nearest">Nearest</option>
                                                        <option value="up">Round Up</option>
                                                        <option value="down">Round Down</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label htmlFor="roundOffValue" className={sharedSubLabelClass(isDarkTheme)}>Round Off To</label>
                                                    <select
                                                        id="roundOffValue"
                                                        value={localSettings.roundOffValue}
                                                        onChange={e => handleNumericChange('roundOffValue', e.target.value)}
                                                        className={sharedInputClass(isDarkTheme)}
                                                    >
                                                        <option value="0.01">0.01 (Fils)</option>
                                                        <option value="0.05">0.05 (5 Fils)</option>
                                                        <option value="0.1">0.10 (10 Fils)</option>
                                                        <option value="0.25">0.25 (25 Fils)</option>
                                                        <option value="0.5">0.50 (50 Fils)</option>
                                                        <option value="1">1.00 (1 BHD)</option>
                                                    </select>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'defaults':
                return (
                    <div className="space-y-6">
                        <div className={sharedCardClass(isDarkTheme)}>
                            <h2 className={sharedHeadingClass(isDarkTheme)}>Quotation Item Defaults</h2>
                            <p className={sharedDescriptionClass(isDarkTheme)}>Set the default values for new items added to a quotation.</p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <label htmlFor="defaultItemWidth" className={sharedLabelClass(isDarkTheme)}>Default Width (cm)</label>
                                    <input id="defaultItemWidth" type="number" value={localSettings.defaultItemWidth} onChange={e => handleNumericChange('defaultItemWidth', e.target.value)} className={sharedInputClass(isDarkTheme)} min="0" />
                                </div>
                                <div>
                                    <label htmlFor="defaultItemHeight" className={sharedLabelClass(isDarkTheme)}>Default Height (cm)</label>
                                    <input id="defaultItemHeight" type="number" value={localSettings.defaultItemHeight} onChange={e => handleNumericChange('defaultItemHeight', e.target.value)} className={sharedInputClass(isDarkTheme)} min="0" />
                                </div>
                                <div>
                                    <label htmlFor="defaultItemQuantity" className={sharedLabelClass(isDarkTheme)}>Default Quantity</label>
                                    <input id="defaultItemQuantity" type="number" value={localSettings.defaultItemQuantity} onChange={e => handleNumericChange('defaultItemQuantity', e.target.value)} className={sharedInputClass(isDarkTheme)} min="1" />
                                </div>
                            </div>
                        </div>
                        <div className={sharedCardClass(isDarkTheme)}>
                            <h2 className={sharedHeadingClass(isDarkTheme)}>Template Defaults</h2>
                            <p className={sharedDescriptionClass(isDarkTheme)}>Set the default fullness for new templates created on the Templates page.</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="defaultTemplateFullnessFront" className={sharedLabelClass(isDarkTheme)}>Default Fullness (Front)</label>
                                    <input id="defaultTemplateFullnessFront" type="number" value={localSettings.defaultTemplateFullnessFront} onChange={e => handleNumericChange('defaultTemplateFullnessFront', e.target.value)} className={sharedInputClass(isDarkTheme)} min="0" step="0.1" />
                                </div>
                                <div>
                                    <label htmlFor="defaultTemplateFullnessBack" className={sharedLabelClass(isDarkTheme)}>Default Fullness (Back)</label>
                                    <input id="defaultTemplateFullnessBack" type="number" value={localSettings.defaultTemplateFullnessBack} onChange={e => handleNumericChange('defaultTemplateFullnessBack', e.target.value)} className={sharedInputClass(isDarkTheme)} min="0" step="0.1" />
                                </div>
                            </div>
                        </div>
                        <div className={sharedCardClass(isDarkTheme)}>
                            <h2 className={sharedHeadingClass(isDarkTheme)}>Default Room Names</h2>
                            <p className={sharedDescriptionClass(isDarkTheme)}>Manage the list of room names available in the quotation table dropdown.</p>
                            <div className="space-y-3">
                                {localSettings.roomOptions.map((room) => (
                                    <div key={room.id} className="flex items-center gap-3">
                                        <input
                                            type="text"
                                            value={room.name}
                                            onChange={e => handleRoomNameChange(room.id, toTitleCase(e.target.value))}
                                            onBlur={e => handleRoomNameChange(room.id, toTitleCase(e.target.value))}
                                            onPaste={e => {
                                                setTimeout(() => {
                                                    const pastedValue = e.currentTarget.value;
                                                    handleRoomNameChange(room.id, toTitleCase(pastedValue));
                                                }, 0);
                                            }}
                                            className={sharedInputClass(isDarkTheme)}
                                            placeholder="Enter room name"
                                        />
                                        <button onClick={() => handleRemoveRoom(room.id)} className={`flex-shrink-0 transition-colors p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500/50 ${isDarkTheme ? 'text-slate-500 hover:text-red-500' : 'text-gray-400 hover:text-red-500'}`} title="Remove Room">
                                            <TrashIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                ))}
                                <button
                                    onClick={handleAddRoom}
                                    className={`w-full flex items-center justify-center gap-2 mt-4 px-4 py-2 border border-dashed font-semibold rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                                        isDarkTheme 
                                            ? 'bg-slate-600/50 border-slate-500 text-slate-300 hover:bg-slate-700/50 hover:border-slate-400 focus:ring-slate-400' 
                                            : 'bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100 hover:border-gray-400 focus:ring-blue-400'
                                    }`}
                                >
                                    <PlusIcon className="w-5 h-5" />
                                    Add Room
                                </button>
                            </div>
                        </div>
                    </div>
                );
            case 'document':
                return (
                    <div className="space-y-6">
                        <div className={sharedCardClass(isDarkTheme)}>
                            <h2 className={sharedHeadingClass(isDarkTheme)}>Quotation Text Blocks</h2>
                            <p className={sharedDescriptionClass(isDarkTheme)}>Define the terms and text blocks that will appear on every quotation preview.</p>
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="scopeOfWork" className={sharedLabelClass(isDarkTheme)}>Scope of Work</label>
                                    <textarea
                                        id="scopeOfWork"
                                        rows={3}
                                        value={localSettings.scopeOfWork}
                                        onChange={e => setLocalSettings(prev => ({ ...prev, scopeOfWork: e.target.value }))}
                                        className={sharedInputClass(isDarkTheme)}
                                        placeholder="Enter default scope of work..."
                                    />
                                </div>
                                <div>
                                    <label htmlFor="termsAndConditions" className={sharedLabelClass(isDarkTheme)}>Terms & Conditions</label>
                                    <textarea
                                        id="termsAndConditions"
                                        rows={5}
                                        value={localSettings.termsAndConditions}
                                        onChange={e => setLocalSettings(prev => ({ ...prev, termsAndConditions: e.target.value }))}
                                        className={sharedInputClass(isDarkTheme)}
                                        placeholder="Enter terms and conditions here..."
                                    />
                                    <p className={`text-xs mt-1 ${isDarkTheme ? 'text-slate-500' : 'text-gray-500'}`}>
                                        Use the placeholder <code className={`px-1 py-0.5 rounded text-xs ${isDarkTheme ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-gray-700'}`}>{'{delivery_estimate}'}</code> to show a dynamic delivery time.
                                    </p>
                                </div>
                                <div>
                                    <label htmlFor="paymentTerms" className={sharedLabelClass(isDarkTheme)}>Payment Terms</label>
                                    <textarea
                                        id="paymentTerms"
                                        rows={2}
                                        value={localSettings.paymentTerms}
                                        onChange={e => setLocalSettings(prev => ({ ...prev, paymentTerms: e.target.value }))}
                                        className={sharedInputClass(isDarkTheme)}
                                        placeholder="e.g., 50% advance..."
                                    />
                                </div>
                                <div>
                                    <label htmlFor="specialNotes" className={sharedLabelClass(isDarkTheme)}>Special Notes</label>
                                    <textarea
                                        id="specialNotes"
                                        rows={3}
                                        value={localSettings.specialNotes}
                                        onChange={e => setLocalSettings(prev => ({ ...prev, specialNotes: e.target.value }))}
                                        className={sharedInputClass(isDarkTheme)}
                                        placeholder="Enter special notes that will appear in red on quotations..."
                                    />
                                    <p className={sharedHelpTextClass(isDarkTheme)}>
                                        These notes will appear prominently in red color on all quotation previews and PDFs.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className={sharedCardClass(isDarkTheme)}>
                            <h2 className={sharedHeadingClass(isDarkTheme)}>Delivery Time Tiers</h2>
                            <p className={sharedDescriptionClass(isDarkTheme)}>Define the timeframes for the <code className={`px-1 py-0.5 rounded text-xs ${isDarkTheme ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-gray-700'}`}>{'{delivery_estimate}'}</code> placeholder based on total window quantity.</p>
                            <div className="space-y-3">
                                {localSettings.deliveryEstimateTiers.map((tier) => (
                                    <div key={tier.id} className="grid grid-cols-1 sm:grid-cols-8 gap-3 items-center">
                                        <div className="sm:col-span-2">
                                            <label htmlFor={`min-${tier.id}`} className="sr-only">Min Windows</label>
                                            <input id={`min-${tier.id}`} type="number" value={tier.minWindows} onChange={e => handleTierChange(tier.id, 'minWindows', e.target.value)} className={sharedInputClass(isDarkTheme)} placeholder="Min" />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label htmlFor={`max-${tier.id}`} className="sr-only">Max Windows</label>
                                            <input id={`max-${tier.id}`} type="number" value={tier.maxWindows} onChange={e => handleTierChange(tier.id, 'maxWindows', e.target.value)} className={sharedInputClass(isDarkTheme)} placeholder="Max" />
                                        </div>
                                        <div className="sm:col-span-3">
                                            <label htmlFor={`timeframe-${tier.id}`} className="sr-only">Timeframe</label>
                                            <input
                                                id={`timeframe-${tier.id}`}
                                                type="text"
                                                value={tier.timeframe}
                                                onChange={e => handleTierChange(tier.id, 'timeframe', toProperCase(e.target.value))}
                                                onBlur={e => handleTierChange(tier.id, 'timeframe', toProperCase(e.target.value))}
                                                onPaste={e => {
                                                    setTimeout(() => {
                                                        const pastedValue = e.currentTarget.value;
                                                        handleTierChange(tier.id, 'timeframe', toProperCase(pastedValue));
                                                    }, 0);
                                                }}
                                                className={sharedInputClass(isDarkTheme)}
                                                placeholder="e.g., 3-4 weeks"
                                            />
                                        </div>
                                        <div className="sm:col-span-1 text-right">
                                            <button onClick={() => handleRemoveTier(tier.id)} className={`transition-colors p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500/50 ${isDarkTheme ? 'text-slate-500 hover:text-red-500' : 'text-gray-400 hover:text-red-500'}`} title="Remove Tier">
                                                <TrashIcon className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                <button
                                    onClick={handleAddTier}
                                    className={`w-full flex items-center justify-center gap-2 mt-4 px-4 py-2 border border-dashed font-semibold rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                                        isDarkTheme 
                                            ? 'bg-slate-600/50 border-slate-500 text-slate-300 hover:bg-slate-700/50 hover:border-slate-400 focus:ring-slate-400' 
                                            : 'bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100 hover:border-gray-400 focus:ring-blue-400'
                                    }`}
                                >
                                    <PlusIcon className="w-5 h-5" />
                                    Add Tier
                                </button>
                            </div>
                        </div>

                        {/* Stitching Configuration Section */}
                        <div className={sharedCardClass(isDarkTheme)}>
                            <h2 className={sharedHeadingClass(isDarkTheme)}>Stitching Extra Charges</h2>
                            <p className={sharedDescriptionClass(isDarkTheme)}>Configure extra stitching charges for curtains above a certain height threshold.</p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                        Height Threshold (cm)
                                    </label>
                                    <input
                                        type="number"
                                        value={localSettings.stitchingConfig?.thresholdHeight || 350}
                                        onChange={(e) => handleStitchingConfigChange('thresholdHeight', Number(e.target.value))}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            isDarkTheme 
                                                ? 'bg-slate-600 border-slate-500 text-white focus:ring-blue-400' 
                                                : 'bg-white border-gray-300 text-gray-900 focus:ring-blue-500'
                                        }`}
                                        placeholder="350"
                                    />
                                    <p className={`text-xs mt-1 ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                                        Heights above this value will incur extra charges
                                    </p>
                                </div>
                                
                                <div>
                                    <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                        Charge per Extra Meter (BD)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={localSettings.stitchingConfig?.extraChargePerPanel || 75}
                                        onChange={(e) => handleStitchingConfigChange('extraChargePerPanel', Number(e.target.value))}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                                            isDarkTheme 
                                                ? 'bg-slate-600 border-slate-500 text-white focus:ring-blue-400' 
                                                : 'bg-white border-gray-300 text-gray-900 focus:ring-blue-500'
                                        }`}
                                        placeholder="75"
                                    />
                                    <p className={`text-xs mt-1 ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                                        Charge per panel for each extra meter above threshold
                                    </p>
                                </div>
                            </div>
                            
                            <div className={`mt-4 p-4 rounded-lg ${isDarkTheme ? 'bg-slate-700/50' : 'bg-blue-50'}`}>
                                <h4 className={`font-medium mb-2 ${isDarkTheme ? 'text-blue-400' : 'text-blue-800'}`}>
                                    How it works:
                                </h4>
                                <p className={`text-sm ${isDarkTheme ? 'text-slate-300' : 'text-blue-700'}`}>
                                    For every extra meter above {localSettings.stitchingConfig?.thresholdHeight || 350}cm, charge BD {localSettings.stitchingConfig?.extraChargePerPanel || 75} per panel.
                                </p>
                                <div className={`text-sm mt-2 ${isDarkTheme ? 'text-slate-400' : 'text-blue-600'}`}>
                                    <p><strong>Examples:</strong></p>
                                    <p>• 350cm = BD 0 extra (at threshold)</p>
                                    <p>• 400cm = BD {localSettings.stitchingConfig?.extraChargePerPanel || 75} per panel (1 extra meter)</p>
                                    <p>• 500cm = BD {(localSettings.stitchingConfig?.extraChargePerPanel || 75) * 2} per panel (2 extra meters)</p>
                                    <p>• 600cm = BD {(localSettings.stitchingConfig?.extraChargePerPanel || 75) * 3} per panel (3 extra meters)</p>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'application':
                return (
                    <div className="space-y-6">
                        <div className={sharedCardClass(isDarkTheme)}>
                            <h2 className={sharedHeadingClass(isDarkTheme)}>Table Layout Settings</h2>
                            <div className="space-y-4">
                                <div className={`flex items-center justify-between p-4 rounded-lg ${isDarkTheme ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
                                    <div>
                                        <label htmlFor="autoSaveWidths" className={`font-medium cursor-pointer ${isDarkTheme ? 'text-white' : 'text-gray-800'}`}>Auto-save column widths</label>
                                        <p className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>Automatically save resized column widths in the quotation table.</p>
                                    </div>
                                    <div className="flex-shrink-0 ml-4">
                                        <input
                                            id="autoSaveWidths"
                                            type="checkbox"
                                            checked={localSettings.autoSaveColumnWidths}
                                            onChange={e => setLocalSettings(prev => ({ ...prev, autoSaveColumnWidths: e.target.checked }))}
                                            className={`h-6 w-6 rounded text-blue-500 focus:ring-blue-500 cursor-pointer ${isDarkTheme ? 'border-slate-500 bg-slate-600' : 'border-gray-300 bg-white'}`}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className={sharedLabelClass(isDarkTheme)}>Layout Management</label>
                                    <button
                                        onClick={onResetColumnWidths}
                                        className={`flex items-center justify-center gap-2 w-full md:w-auto px-4 py-2 font-semibold rounded-lg shadow-md focus:outline-none focus:ring-2 transition-colors ${
                                            isDarkTheme 
                                                ? 'bg-slate-600 text-white hover:bg-slate-700 focus:ring-slate-400' 
                                                : 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-400'
                                        }`}
                                    >
                                        Reset Quotation Table Column Widths to Default
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className={sharedCardClass(isDarkTheme)}>
                            <h2 className={sharedHeadingClass(isDarkTheme)}>Data Management</h2>
                            <p className={sharedDescriptionClass(isDarkTheme)}>Backup your data to a file or restore it. Be careful, importing will overwrite existing data.</p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <button
                                    onClick={onExport}
                                    className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-400 transition-colors"
                                >
                                    <DownloadIcon className="w-5 h-5" />
                                    Export Data
                                </button>

                                <label className="cursor-pointer flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-colors">
                                    <UploadIcon className="w-5 h-5" />
                                    Import Data
                                    <input type="file" accept=".json" className="hidden" onChange={onImport} />
                                </label>

                                <button
                                    onClick={onReset}
                                    className="flex items-center justify-center gap-2 px-4 py-3 bg-red-700 text-white font-semibold rounded-lg shadow-md hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
                                >
                                    <RefreshIcon className="w-5 h-5" />
                                    Reset App
                                </button>
                            </div>
                        </div>
                    </div>
                );
            case 'updates':
                return (
                    <div className="space-y-6">
                        <div className={sharedCardClass(isDarkTheme)}>
                            <h2 className={sharedHeadingClass(isDarkTheme)}>Application Updates</h2>
                            <p className={sharedDescriptionClass(isDarkTheme)}>Manage application updates and check your current version.</p>

                            <div className="space-y-4">
                                <div className={`p-4 rounded-lg ${isDarkTheme ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
                                    <h3 className={`text-lg font-medium mb-2 ${isDarkTheme ? 'text-white' : 'text-gray-800'}`}>Current Version</h3>
                                    <p className={`text-lg font-mono ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>{updateInfo.version}</p>
                                </div>

                                {updateInfo.latestVersion && updateInfo.latestVersion !== updateInfo.version && (
                                    <div className={`p-4 rounded-lg ${isDarkTheme ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
                                        <h3 className={`text-lg font-medium mb-2 ${isDarkTheme ? 'text-white' : 'text-gray-800'}`}>Latest Version</h3>
                                        <p className="text-green-500 text-lg font-mono">{updateInfo.latestVersion}</p>
                                    </div>
                                )}

                                <div className={`p-4 rounded-lg ${isDarkTheme ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
                                    <h3 className={`text-lg font-medium mb-3 ${isDarkTheme ? 'text-white' : 'text-gray-800'}`}>Update Status</h3>
                                    <div className="space-y-3">
                                        {updateInfo.hasUpdate && (
                                            <div className="flex items-center gap-3">
                                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                                <span className="text-green-500 font-medium">Update Available!</span>
                                            </div>
                                        )}

                                        {updateInfo.error && (
                                            <div className="flex items-start gap-3">
                                                <div className="w-3 h-3 bg-orange-500 rounded-full mt-0.5"></div>
                                                <div>
                                                    <span className="text-orange-500 font-medium">Notice:</span>
                                                    <p className={`text-sm mt-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-600'}`}>{updateInfo.error}</p>
                                                </div>
                                            </div>
                                        )}

                                        {!updateInfo.hasUpdate && !updateInfo.error && !updateInfo.isChecking && !updateInfo.hasChecked && (
                                            <div className="flex items-center gap-3">
                                                <div className={`w-3 h-3 rounded-full ${isDarkTheme ? 'bg-slate-500' : 'bg-gray-400'}`}></div>
                                                <span className={isDarkTheme ? 'text-slate-400' : 'text-gray-500'}>No updates checked yet</span>
                                            </div>
                                        )}

                                        {!updateInfo.hasUpdate && !updateInfo.error && !updateInfo.isChecking && updateInfo.hasChecked && (
                                            <div className="flex items-start gap-3">
                                                <div className="w-3 h-3 bg-blue-500 rounded-full mt-0.5"></div>
                                                <div>
                                                    <span className="text-blue-500 font-medium">You're up to date</span>
                                                    {updateInfo.note && (
                                                        <p className={`text-sm mt-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-600'}`}>{updateInfo.note}</p>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <button
                                        onClick={checkForUpdates}
                                        disabled={updateInfo.isChecking}
                                        className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                                    >
                                        <UpdateIcon className={`w-5 h-5 ${updateInfo.isChecking ? 'animate-spin' : ''}`} />
                                        {updateInfo.isChecking ? 'Checking...' : 'Check for Updates'}
                                    </button>

                                    {updateInfo.hasUpdate && (
                                        <button
                                            onClick={installUpdate}
                                            className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-400 transition-colors"
                                        >
                                            <DownloadIcon className="w-5 h-5" />
                                            Install Update
                                        </button>
                                    )}
                                </div>

                                <div className={`p-4 rounded-lg ${isDarkTheme ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
                                    <h3 className={`text-lg font-medium mb-2 ${isDarkTheme ? 'text-white' : 'text-gray-800'}`}>Update Information</h3>
                                    <div className={`text-sm space-y-2 ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                                        <p>• Updates are automatically checked when the app starts</p>
                                        <p>• Manual update checking is available here and in the sidebar</p>
                                        <p>• Updates require the app to restart to complete installation</p>
                                        <p>• Update functionality is only available in the packaged desktop app</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            default: return null;
        }
    }

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                <h1 className={`text-3xl font-bold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>Settings</h1>
                <button
                    onClick={handleSave}
                    className={`flex items-center justify-center gap-2 px-5 py-2.5 font-semibold rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-opacity-75 transition-colors ${
                        isDarkTheme 
                            ? 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-400' 
                            : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 shadow-blue-200/50'
                    }`}
                >
                    Save All Settings
                </button>
            </div>

            <div className={`border-b ${isDarkTheme ? 'border-slate-700' : 'border-gray-200'}`}>
                <nav className="-mb-px flex flex-wrap space-x-6 sm:space-x-8" aria-label="Tabs">
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors focus:outline-none ${activeTab === tab.id
                                    ? `border-blue-500 ${isDarkTheme ? 'text-blue-400' : 'text-blue-600'}`
                                    : `border-transparent ${isDarkTheme ? 'text-slate-400 hover:text-slate-200 hover:border-slate-500' : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'}`
                                }`}
                            aria-current={activeTab === tab.id ? 'page' : undefined}
                        >
                            {tab.name}
                        </button>
                    ))}
                </nav>
            </div>

            <div className="pt-4">
                {renderContent()}
            </div>
        </div>
    );
};
