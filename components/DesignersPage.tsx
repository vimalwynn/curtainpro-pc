import React, { useState, useMemo } from 'react';
import type { Designer } from '../types';

interface DesignersPageProps {
    designers: Designer[];
    setDesigners: React.Dispatch<React.SetStateAction<Designer[]>>;
    isDarkTheme: boolean;
}

export const DesignersPage: React.FC<DesignersPageProps> = ({
    designers,
    setDesigners,
    isDarkTheme
}) => {
    const [isAddingDesigner, setIsAddingDesigner] = useState(false);
    const [editingDesigner, setEditingDesigner] = useState<Designer | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showInactiveDesigners, setShowInactiveDesigners] = useState(false);

    // Filter designers based on search and active status
    const filteredDesigners = useMemo(() => {
        return designers.filter(designer => {
            const matchesSearch = designer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                designer.email.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = showInactiveDesigners || designer.isActive;
            return matchesSearch && matchesStatus;
        });
    }, [designers, searchTerm, showInactiveDesigners]);

    const handleAddDesigner = () => {
        const newDesigner: Designer = {
            id: Date.now().toString(),
            name: '',
            email: '',
            phone: '',
            commissionRate: 5, // Default 5%
            commissionType: 'percentage',
            isActive: true,
            joinDate: new Date().toISOString(),
            totalCommissionEarned: 0
        };
        setEditingDesigner(newDesigner);
        setIsAddingDesigner(true);
    };

    const handleSaveDesigner = (designer: Designer) => {
        if (isAddingDesigner) {
            setDesigners(prev => [...prev, designer]);
        } else {
            setDesigners(prev => prev.map(d => d.id === designer.id ? designer : d));
        }
        setEditingDesigner(null);
        setIsAddingDesigner(false);
    };

    const handleDeleteDesigner = (designerId: string) => {
        if (confirm('Are you sure you want to delete this designer? This action cannot be undone.')) {
            setDesigners(prev => prev.filter(d => d.id !== designerId));
        }
    };

    const handleToggleStatus = (designerId: string) => {
        setDesigners(prev => prev.map(d => 
            d.id === designerId ? { ...d, isActive: !d.isActive } : d
        ));
    };

    const containerClass = `min-h-screen transition-colors duration-200 ${
        isDarkTheme ? 'bg-slate-900' : 'bg-gray-50'
    }`;

    const cardClass = `rounded-lg shadow-sm border transition-all duration-200 ${
        isDarkTheme 
            ? 'bg-slate-800/50 border-slate-700 hover:bg-slate-800' 
            : 'bg-white border-gray-200 hover:shadow-md'
    }`;

    const inputClass = `w-full px-3 py-2 border rounded-md transition-colors ${
        isDarkTheme
            ? 'bg-slate-700/50 border-slate-600 text-white placeholder-slate-400 focus:border-blue-500'
            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`;

    const buttonClass = `px-4 py-2 rounded-md font-medium transition-all duration-200 ${
        isDarkTheme
            ? 'bg-blue-600 hover:bg-blue-700 text-white'
            : 'bg-blue-600 hover:bg-blue-700 text-white'
    }`;

    const secondaryButtonClass = `px-4 py-2 rounded-md font-medium transition-all duration-200 ${
        isDarkTheme
            ? 'bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600'
            : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300'
    }`;

    return (
        <div className={containerClass}>
            <div className="p-6">
                {/* Header */}
                <div className={`${cardClass} p-6 mb-6`}>
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <h1 className={`text-2xl font-bold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                Designers Management
                            </h1>
                            <p className={`text-sm mt-1 ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                                Manage designers and their commission settings
                            </p>
                        </div>
                        <button
                            onClick={handleAddDesigner}
                            className={buttonClass}
                        >
                            + Add Designer
                        </button>
                    </div>

                    {/* Search and Filters */}
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                            <input
                                type="text"
                                placeholder="Search designers by name or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className={inputClass}
                            />
                        </div>
                        <div className="flex items-center">
                            <label className="flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={showInactiveDesigners}
                                    onChange={(e) => setShowInactiveDesigners(e.target.checked)}
                                    className="mr-2"
                                />
                                <span className={`text-sm ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                    Show inactive designers
                                </span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Designers Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredDesigners.map(designer => (
                        <DesignerCard
                            key={designer.id}
                            designer={designer}
                            isDarkTheme={isDarkTheme}
                            onEdit={() => setEditingDesigner(designer)}
                            onDelete={() => handleDeleteDesigner(designer.id)}
                            onToggleStatus={() => handleToggleStatus(designer.id)}
                        />
                    ))}
                </div>

                {filteredDesigners.length === 0 && (
                    <div className={`${cardClass} p-8 text-center`}>
                        <div className={`text-lg font-medium mb-2 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                            No designers found
                        </div>
                        <p className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                            {searchTerm ? 'Try adjusting your search criteria' : 'Add your first designer to get started'}
                        </p>
                    </div>
                )}
            </div>

            {/* Designer Form Modal */}
            {editingDesigner && (
                <DesignerFormModal
                    designer={editingDesigner}
                    isAdding={isAddingDesigner}
                    isDarkTheme={isDarkTheme}
                    onSave={handleSaveDesigner}
                    onCancel={() => {
                        setEditingDesigner(null);
                        setIsAddingDesigner(false);
                    }}
                />
            )}
        </div>
    );
};

// Designer Card Component
interface DesignerCardProps {
    designer: Designer;
    isDarkTheme: boolean;
    onEdit: () => void;
    onDelete: () => void;
    onToggleStatus: () => void;
}

const DesignerCard: React.FC<DesignerCardProps> = ({
    designer,
    isDarkTheme,
    onEdit,
    onDelete,
    onToggleStatus
}) => {
    const cardClass = `rounded-lg shadow-sm border transition-all duration-200 p-6 ${
        isDarkTheme 
            ? 'bg-slate-800/50 border-slate-700 hover:bg-slate-800' 
            : 'bg-white border-gray-200 hover:shadow-md'
    }`;

    const formatCommissionType = (type: string) => {
        switch (type) {
            case 'percentage': return 'Percentage';
            case 'fixed-per-quotation': return 'Fixed per Quotation';
            case 'fixed-per-item': return 'Fixed per Item';
            default: return type;
        }
    };

    const formatCurrency = (amount: number) => {
        return amount.toLocaleString('en-US', { style: 'currency', currency: 'BHD', minimumFractionDigits: 3 });
    };

    return (
        <div className={cardClass}>
            <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                    <h3 className={`text-lg font-semibold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                        {designer.name}
                    </h3>
                    <p className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                        {designer.email}
                    </p>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                    designer.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                }`}>
                    {designer.isActive ? 'Active' : 'Inactive'}
                </div>
            </div>

            <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                    <span className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                        Commission:
                    </span>
                    <span className={`text-sm font-medium ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                        {designer.commissionType === 'percentage' 
                            ? `${designer.commissionRate}%` 
                            : formatCurrency(designer.fixedAmount || 0)
                        }
                    </span>
                </div>
                <div className="flex justify-between">
                    <span className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                        Type:
                    </span>
                    <span className={`text-sm ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                        {formatCommissionType(designer.commissionType)}
                    </span>
                </div>
                <div className="flex justify-between">
                    <span className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                        Total Earned:
                    </span>
                    <span className={`text-sm font-medium ${isDarkTheme ? 'text-green-400' : 'text-green-600'}`}>
                        {formatCurrency(designer.totalCommissionEarned)}
                    </span>
                </div>
                <div className="flex justify-between">
                    <span className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                        Phone:
                    </span>
                    <span className={`text-sm ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                        {designer.phone || 'N/A'}
                    </span>
                </div>
            </div>

            <div className="flex gap-2">
                <button
                    onClick={onEdit}
                    className={`flex-1 px-3 py-2 text-sm rounded-md transition-colors ${
                        isDarkTheme
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                >
                    Edit
                </button>
                <button
                    onClick={onToggleStatus}
                    className={`px-3 py-2 text-sm rounded-md transition-colors ${
                        designer.isActive
                            ? isDarkTheme
                                ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                                : 'bg-yellow-600 hover:bg-yellow-700 text-white'
                            : isDarkTheme
                                ? 'bg-green-600 hover:bg-green-700 text-white'
                                : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                >
                    {designer.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button
                    onClick={onDelete}
                    className={`px-3 py-2 text-sm rounded-md transition-colors ${
                        isDarkTheme
                            ? 'bg-red-600 hover:bg-red-700 text-white'
                            : 'bg-red-600 hover:bg-red-700 text-white'
                    }`}
                >
                    Delete
                </button>
            </div>
        </div>
    );
};

// Designer Form Modal Component
interface DesignerFormModalProps {
    designer: Designer;
    isAdding: boolean;
    isDarkTheme: boolean;
    onSave: (designer: Designer) => void;
    onCancel: () => void;
}

const DesignerFormModal: React.FC<DesignerFormModalProps> = ({
    designer,
    isAdding,
    isDarkTheme,
    onSave,
    onCancel
}) => {
    const [formData, setFormData] = useState<Designer>({ ...designer });
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    const validateForm = () => {
        const newErrors: { [key: string]: string } = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        if (formData.commissionRate < 0 || formData.commissionRate > 100) {
            newErrors.commissionRate = 'Commission rate must be between 0 and 100';
        }

        if ((formData.commissionType === 'fixed-per-quotation' || formData.commissionType === 'fixed-per-item') && (!formData.fixedAmount || formData.fixedAmount <= 0)) {
            newErrors.fixedAmount = 'Fixed amount must be greater than 0';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validateForm()) {
            onSave(formData);
        }
    };

    const inputClass = `w-full px-3 py-2 border rounded-md transition-colors ${
        isDarkTheme
            ? 'bg-slate-700/50 border-slate-600 text-white placeholder-slate-400 focus:border-blue-500'
            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`;

    const errorInputClass = `w-full px-3 py-2 border rounded-md transition-colors ${
        isDarkTheme
            ? 'bg-slate-700/50 border-red-500 text-white placeholder-slate-400 focus:border-red-400'
            : 'bg-white border-red-300 text-gray-900 placeholder-gray-500 focus:border-red-400'
    } focus:outline-none focus:ring-2 focus:ring-red-500/20`;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className={`rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto ${
                isDarkTheme ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
            }`}>
                <div className="p-6">
                    <h2 className={`text-xl font-bold mb-4 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                        {isAdding ? 'Add New Designer' : 'Edit Designer'}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                Name *
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                className={errors.name ? errorInputClass : inputClass}
                                placeholder="Enter designer name"
                            />
                            {errors.name && (
                                <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                            )}
                        </div>

                        <div>
                            <label className={`block text-sm font-medium mb-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                Email *
                            </label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                className={errors.email ? errorInputClass : inputClass}
                                placeholder="Enter email address"
                            />
                            {errors.email && (
                                <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label className={`block text-sm font-medium mb-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                Phone
                            </label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                                className={inputClass}
                                placeholder="Enter phone number"
                            />
                        </div>

                        <div>
                            <label className={`block text-sm font-medium mb-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                Commission Type
                            </label>
                            <select
                                value={formData.commissionType}
                                onChange={(e) => setFormData(prev => ({ 
                                    ...prev, 
                                    commissionType: e.target.value as 'percentage' | 'fixed-per-quotation' | 'fixed-per-item' 
                                }))}
                                className={inputClass}
                            >
                                <option value="percentage">Percentage</option>
                                <option value="fixed-per-quotation">Fixed per Quotation</option>
                                <option value="fixed-per-item">Fixed per Item</option>
                            </select>
                        </div>

                        {formData.commissionType === 'percentage' ? (
                            <div>
                                <label className={`block text-sm font-medium mb-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                    Commission Rate (%)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    step="0.1"
                                    value={formData.commissionRate}
                                    onChange={(e) => setFormData(prev => ({ ...prev, commissionRate: Number(e.target.value) }))}
                                    className={errors.commissionRate ? errorInputClass : inputClass}
                                    placeholder="Enter commission percentage"
                                />
                                {errors.commissionRate && (
                                    <p className="text-red-500 text-xs mt-1">{errors.commissionRate}</p>
                                )}
                            </div>
                        ) : (
                            <div>
                                <label className={`block text-sm font-medium mb-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                    Fixed Amount (BHD)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.001"
                                    value={formData.fixedAmount || ''}
                                    onChange={(e) => setFormData(prev => ({ ...prev, fixedAmount: Number(e.target.value) }))}
                                    className={errors.fixedAmount ? errorInputClass : inputClass}
                                    placeholder="Enter fixed amount"
                                />
                                {errors.fixedAmount && (
                                    <p className="text-red-500 text-xs mt-1">{errors.fixedAmount}</p>
                                )}
                            </div>
                        )}

                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                id="isActive"
                                checked={formData.isActive}
                                onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                                className="mr-2"
                            />
                            <label htmlFor="isActive" className={`text-sm ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                Active Designer
                            </label>
                        </div>

                        <div className="flex gap-3 pt-4">
                            <button
                                type="button"
                                onClick={onCancel}
                                className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors ${
                                    isDarkTheme
                                        ? 'bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600'
                                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300'
                                }`}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors ${
                                    isDarkTheme
                                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                                }`}
                            >
                                {isAdding ? 'Add Designer' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};
