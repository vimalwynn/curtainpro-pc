import React, { useState, useEffect } from 'react';
import type { TemplateOption, ProductOption, AppSettings } from '../types';

// Icon components
const PlusIcon: React.FC<{ className?: string }> = ({ className }) => 
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
    </svg>;

const TrashIcon: React.FC<{ className?: string }> = ({ className }) => 
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
    </svg>;

const EditIcon: React.FC<{ className?: string }> = ({ className }) => 
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
        <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
    </svg>;

// Multi-select dropdown component
const MultiSelectDropdown: React.FC<{
    options: ProductOption[];
    selectedIds: string[];
    onChange: (selectedIds: string[]) => void;
    placeholder: string;
    isDarkTheme: boolean;
}> = ({ options, selectedIds, onChange, placeholder, isDarkTheme }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    const toggleOption = (optionId: string) => {
        if (selectedIds.includes(optionId)) {
            onChange(selectedIds.filter(id => id !== optionId));
        } else {
            onChange([...selectedIds, optionId]);
        }
    };

    const selectedOptions = options.filter(opt => selectedIds.includes(opt.id));

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full px-4 py-2.5 border rounded-lg text-left focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isDarkTheme 
                        ? 'bg-slate-700 border-slate-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-900'
                }`}
            >
                {selectedOptions.length > 0 
                    ? `${selectedOptions.length} selected`
                    : placeholder
                }
            </button>
            
            {isOpen && (
                <div className={`absolute z-10 w-full mt-1 border rounded-lg shadow-lg max-h-60 overflow-y-auto ${
                    isDarkTheme 
                        ? 'bg-slate-700 border-slate-600' 
                        : 'bg-white border-gray-300'
                }`}>
                    {options.map(option => (
                        <label
                            key={option.id}
                            className={`flex items-center px-3 py-2 hover:${isDarkTheme ? 'bg-slate-600' : 'bg-gray-100'} cursor-pointer`}
                        >
                            <input
                                type="checkbox"
                                checked={selectedIds.includes(option.id)}
                                onChange={() => toggleOption(option.id)}
                                className="mr-3"
                            />
                            <span className={isDarkTheme ? 'text-white' : 'text-gray-900'}>
                                {option.name}
                            </span>
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
};

interface TemplatesPageProps {
    templateOptions: TemplateOption[];
    setTemplateOptions: React.Dispatch<React.SetStateAction<TemplateOption[]>>;
    productOptions: ProductOption[];
    settings: AppSettings;
    isDarkTheme?: boolean;
}

export const TemplatesPage: React.FC<TemplatesPageProps> = ({
    templateOptions,
    setTemplateOptions,
    productOptions,
    settings,
    isDarkTheme = true
}) => {
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<TemplateOption | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Form state
    const [formData, setFormData] = useState<Partial<TemplateOption>>({
        id: '',
        name: '',
        fullnessFront: 2.5,
        fullnessBack: 2.5,
        calculationType: 'running-meter',
        defaultFabricId: '',
        defaultSheerId: '',
        defaultLiningId: '',
        defaultFrontMotorId: '',
        defaultBackMotorId: '',
        defaultFrontAccessoryIds: [],
        defaultBackAccessoryIds: [],
        stitchingPricePerPanelFabric: 0,
        stitchingPricePerPanelSheer: 0,
        stitchingPricePerPanelLining: 0,
        fixingPricePerSqM: 0
    });

    // Shared styles
    const cardClass = `${isDarkTheme ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'} border rounded-xl p-6 shadow-lg`;
    const inputClass = `w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
        isDarkTheme ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
    }`;
    const buttonClass = `px-4 py-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2`;
    const primaryButtonClass = `${buttonClass} bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-400`;
    const secondaryButtonClass = `${buttonClass} ${isDarkTheme ? 'bg-slate-600 hover:bg-slate-700 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'} focus:ring-gray-400`;
    const dangerButtonClass = `${buttonClass} bg-red-600 hover:bg-red-700 text-white focus:ring-red-400`;

    // Filter templates
    const filteredTemplates = templateOptions.filter(template =>
        template.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Filter product options by category
    const fabricOptions = productOptions.filter(p => p.category === 'Fabric');
    const sheerOptions = productOptions.filter(p => p.category === 'Sheer');
    const liningOptions = productOptions.filter(p => p.category === 'Blackout');
    const motorOptions = productOptions.filter(p => p.category === 'Motor');
    const accessoryOptions = productOptions.filter(p => p.category === 'Accessory');

    // Form handlers
    const handleInputChange = (field: keyof TemplateOption, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        if (!formData.name?.trim()) {
            alert('Please enter a template name');
            return;
        }

        const templateData: TemplateOption = {
            id: editingTemplate?.id || Date.now().toString(),
            name: formData.name.trim(),
            fullnessFront: formData.fullnessFront || 2.5,
            fullnessBack: formData.fullnessBack || 2.5,
            calculationType: formData.calculationType || 'running-meter',
            defaultFabricId: formData.defaultFabricId || '',
            defaultSheerId: formData.defaultSheerId || '',
            defaultLiningId: formData.defaultLiningId || '',
            defaultFrontMotorId: formData.defaultFrontMotorId || '',
            defaultBackMotorId: formData.defaultBackMotorId || '',
            defaultFrontAccessoryIds: formData.defaultFrontAccessoryIds || [],
            defaultBackAccessoryIds: formData.defaultBackAccessoryIds || [],
            stitchingPricePerPanelFabric: formData.stitchingPricePerPanelFabric || 0,
            stitchingPricePerPanelSheer: formData.stitchingPricePerPanelSheer || 0,
            stitchingPricePerPanelLining: formData.stitchingPricePerPanelLining || 0,
            fixingPricePerSqM: formData.fixingPricePerSqM || 0
        };

        if (editingTemplate) {
            setTemplateOptions(prev => prev.map(t => t.id === editingTemplate.id ? templateData : t));
        } else {
            setTemplateOptions(prev => [...prev, templateData]);
        }

        resetForm();
    };

    const handleEdit = (template: TemplateOption) => {
        setEditingTemplate(template);
        setFormData(template);
        setShowAddForm(true);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this template?')) {
            setTemplateOptions(prev => prev.filter(t => t.id !== id));
        }
    };

    const resetForm = () => {
        setShowAddForm(false);
        setEditingTemplate(null);
        setFormData({
            id: '',
            name: '',
            fullnessFront: 2.5,
            fullnessBack: 2.5,
            calculationType: 'running-meter',
            defaultFabricId: '',
            defaultSheerId: '',
            defaultLiningId: '',
            defaultFrontMotorId: '',
            defaultBackMotorId: '',
            defaultFrontAccessoryIds: [],
            defaultBackAccessoryIds: [],
            stitchingPricePerPanelFabric: 0,
            stitchingPricePerPanelSheer: 0,
            stitchingPricePerPanelLining: 0,
            fixingPricePerSqM: 0
        });
    };

    const formatCurrency = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'BHD', minimumFractionDigits: 3, maximumFractionDigits: 3 });

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className={cardClass}>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <h1 className={`text-3xl font-bold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                            Template Management
                        </h1>
                        <p className={`mt-1 ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                            Manage curtain templates with default settings and pricing
                        </p>
                    </div>
                    <button
                        onClick={() => setShowAddForm(true)}
                        className={primaryButtonClass}
                    >
                        <div className="flex items-center gap-2">
                            <PlusIcon className="w-5 h-5" />
                            Add Template
                        </div>
                    </button>
                </div>

                {/* Search */}
                <div className="mt-6">
                    <input
                        type="text"
                        placeholder="Search templates..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={inputClass}
                    />
                </div>
            </div>

            {/* Add/Edit Form */}
            {showAddForm && (
                <div className={cardClass}>
                    <div className="flex justify-between items-center mb-6">
                        <h2 className={`text-xl font-semibold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                            {editingTemplate ? 'Edit Template' : 'Add New Template'}
                        </h2>
                        <button onClick={resetForm} className={secondaryButtonClass}>
                            Cancel
                        </button>
                    </div>

                    <div className="space-y-6">
                        {/* Basic Info */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Template Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.name || ''}
                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                    className={inputClass}
                                    placeholder="e.g., Double Layer Curtain"
                                />
                            </div>
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Calculation Type
                                </label>
                                <select
                                    value={formData.calculationType || 'running-meter'}
                                    onChange={(e) => handleInputChange('calculationType', e.target.value as 'running-meter' | 'square-meter')}
                                    className={inputClass}
                                >
                                    <option value="running-meter">Running Meter</option>
                                    <option value="square-meter">Square Meter</option>
                                </select>
                            </div>
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Fixing Price per m² (BD)
                                </label>
                                <input
                                    type="number"
                                    step="0.001"
                                    value={formData.fixingPricePerSqM || 0}
                                    onChange={(e) => handleInputChange('fixingPricePerSqM', Number(e.target.value))}
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Fullness Settings */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Front Layer Fullness
                                </label>
                                <input
                                    type="number"
                                    step="0.1"
                                    value={formData.fullnessFront || 2.5}
                                    onChange={(e) => handleInputChange('fullnessFront', Number(e.target.value))}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Back Layer Fullness
                                </label>
                                <input
                                    type="number"
                                    step="0.1"
                                    value={formData.fullnessBack || 2.5}
                                    onChange={(e) => handleInputChange('fullnessBack', Number(e.target.value))}
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Default Products */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Default Fabric
                                </label>
                                <select
                                    value={formData.defaultFabricId || ''}
                                    onChange={(e) => handleInputChange('defaultFabricId', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">Select Fabric</option>
                                    {fabricOptions.map(option => (
                                        <option key={option.id} value={option.id}>{option.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Default Sheer
                                </label>
                                <select
                                    value={formData.defaultSheerId || ''}
                                    onChange={(e) => handleInputChange('defaultSheerId', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">Select Sheer</option>
                                    {sheerOptions.map(option => (
                                        <option key={option.id} value={option.id}>{option.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Default Lining
                                </label>
                                <select
                                    value={formData.defaultLiningId || ''}
                                    onChange={(e) => handleInputChange('defaultLiningId', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">Select Lining</option>
                                    {liningOptions.map(option => (
                                        <option key={option.id} value={option.id}>{option.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Default Motor
                                </label>
                                <select
                                    value={formData.defaultFrontMotorId || ''}
                                    onChange={(e) => handleInputChange('defaultFrontMotorId', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">Select Motor</option>
                                    {motorOptions.map(option => (
                                        <option key={option.id} value={option.id}>{option.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Default Accessories */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Front Layer Accessories
                                </label>
                                <MultiSelectDropdown
                                    options={accessoryOptions}
                                    selectedIds={formData.defaultFrontAccessoryIds || []}
                                    onChange={(ids) => handleInputChange('defaultFrontAccessoryIds', ids)}
                                    placeholder="Select front accessories"
                                    isDarkTheme={isDarkTheme}
                                />
                            </div>
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Back Layer Accessories
                                </label>
                                <MultiSelectDropdown
                                    options={accessoryOptions}
                                    selectedIds={formData.defaultBackAccessoryIds || []}
                                    onChange={(ids) => handleInputChange('defaultBackAccessoryIds', ids)}
                                    placeholder="Select back accessories"
                                    isDarkTheme={isDarkTheme}
                                />
                            </div>
                        </div>

                        {/* Stitching Prices */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Fabric Stitching per Panel (BD)
                                </label>
                                <input
                                    type="number"
                                    step="0.001"
                                    value={formData.stitchingPricePerPanelFabric || 0}
                                    onChange={(e) => handleInputChange('stitchingPricePerPanelFabric', Number(e.target.value))}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Sheer Stitching per Panel (BD)
                                </label>
                                <input
                                    type="number"
                                    step="0.001"
                                    value={formData.stitchingPricePerPanelSheer || 0}
                                    onChange={(e) => handleInputChange('stitchingPricePerPanelSheer', Number(e.target.value))}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={`block text-sm font-medium mb-2 ${isDarkTheme ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Lining Stitching per Panel (BD)
                                </label>
                                <input
                                    type="number"
                                    step="0.001"
                                    value={formData.stitchingPricePerPanelLining || 0}
                                    onChange={(e) => handleInputChange('stitchingPricePerPanelLining', Number(e.target.value))}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end mt-6 space-x-3">
                        <button onClick={resetForm} className={secondaryButtonClass}>
                            Cancel
                        </button>
                        <button onClick={handleSave} className={primaryButtonClass}>
                            {editingTemplate ? 'Update Template' : 'Save Template'}
                        </button>
                    </div>
                </div>
            )}

            {/* Templates List */}
            <div className={cardClass}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className={`text-xl font-semibold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                        Templates ({filteredTemplates.length})
                    </h2>
                </div>

                {filteredTemplates.length === 0 ? (
                    <div className="text-center py-12">
                        <p className={`text-lg ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                            {searchTerm ? `No templates found matching "${searchTerm}"` : 'No templates created yet'}
                        </p>
                        {!searchTerm && (
                            <button
                                onClick={() => setShowAddForm(true)}
                                className={`mt-4 ${primaryButtonClass}`}
                            >
                                Create Your First Template
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {filteredTemplates.map(template => (
                            <div key={template.id} className={`p-5 border rounded-lg ${isDarkTheme ? 'border-slate-600 bg-slate-700/50' : 'border-gray-200 bg-gray-50'}`}>
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className={`text-lg font-medium ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                        {template.name}
                                    </h3>
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => handleEdit(template)}
                                            className="text-blue-600 hover:text-blue-800 p-1"
                                            title="Edit"
                                        >
                                            <EditIcon className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(template.id)}
                                            className="text-red-600 hover:text-red-800 p-1"
                                            title="Delete"
                                        >
                                            <TrashIcon className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className={`grid grid-cols-2 gap-4 text-sm ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>
                                    <div>
                                        <span className="font-medium">Calculation:</span><br />
                                        {template.calculationType === 'running-meter' ? 'Running Meter' : 'Square Meter'}
                                    </div>
                                    <div>
                                        <span className="font-medium">Fullness:</span><br />
                                        Front: {template.fullnessFront}x, Back: {template.fullnessBack}x
                                    </div>
                                    <div>
                                        <span className="font-medium">Fabric Stitching:</span><br />
                                        {template.stitchingPricePerPanelFabric ? formatCurrency(template.stitchingPricePerPanelFabric) : 'N/A'}
                                    </div>
                                    <div>
                                        <span className="font-medium">Fixing Price:</span><br />
                                        {template.fixingPricePerSqM ? formatCurrency(template.fixingPricePerSqM) : 'N/A'}
                                    </div>
                                </div>

                                {/* Default Products */}
                                <div className={`mt-4 pt-4 border-t ${isDarkTheme ? 'border-slate-600' : 'border-gray-200'}`}>
                                    <div className={`text-xs ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                                        <span className="font-medium">Defaults:</span>
                                        {template.defaultFabricId && (
                                            <span className="ml-2">
                                                Fabric: {fabricOptions.find(f => f.id === template.defaultFabricId)?.name || 'Unknown'}
                                            </span>
                                        )}
                                        {template.defaultSheerId && (
                                            <span className="ml-2">
                                                Sheer: {sheerOptions.find(s => s.id === template.defaultSheerId)?.name || 'Unknown'}
                                            </span>
                                        )}
                                        {template.defaultLiningId && (
                                            <span className="ml-2">
                                                Lining: {liningOptions.find(l => l.id === template.defaultLiningId)?.name || 'Unknown'}
                                            </span>
                                        )}
                                        {(template.defaultFrontAccessoryIds?.length || template.defaultBackAccessoryIds?.length) && (
                                            <div className="mt-1">
                                                <span className="font-medium">Accessories:</span>
                                                {template.defaultFrontAccessoryIds?.length && (
                                                    <span className="ml-2">
                                                        Front: {template.defaultFrontAccessoryIds.length} selected
                                                    </span>
                                                )}
                                                {template.defaultBackAccessoryIds?.length && (
                                                    <span className="ml-2">
                                                        Back: {template.defaultBackAccessoryIds.length} selected
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
