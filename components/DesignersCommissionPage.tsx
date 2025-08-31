import React, { useState, useMemo } from 'react';
import type { Designer, CommissionCalculation, SavedQuotation } from '../types';

interface DesignersCommissionPageProps {
    designers: Designer[];
    setDesigners: React.Dispatch<React.SetStateAction<Designer[]>>;
    commissions: CommissionCalculation[];
    setCommissions: React.Dispatch<React.SetStateAction<CommissionCalculation[]>>;
    savedQuotations: SavedQuotation[];
    isDarkTheme: boolean;
}

export const DesignersCommissionPage: React.FC<DesignersCommissionPageProps> = ({
    designers,
    setDesigners,
    commissions,
    setCommissions,
    savedQuotations,
    isDarkTheme
}) => {
    const [activeTab, setActiveTab] = useState<'designers' | 'commissions'>('designers');
    
    // Designer management states
    const [isAddingDesigner, setIsAddingDesigner] = useState(false);
    const [editingDesigner, setEditingDesigner] = useState<Designer | null>(null);
    const [designerSearchTerm, setDesignerSearchTerm] = useState('');
    const [showInactiveDesigners, setShowInactiveDesigners] = useState(false);
    
    // Commission management states
    const [selectedDesigner, setSelectedDesigner] = useState<string>('all');
    const [selectedStatus, setSelectedStatus] = useState<string>('all');
    const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
        start: '',
        end: ''
    });

    // Filter designers
    const filteredDesigners = useMemo(() => {
        return designers.filter(designer => {
            const matchesSearch = designer.name.toLowerCase().includes(designerSearchTerm.toLowerCase()) ||
                                designer.email.toLowerCase().includes(designerSearchTerm.toLowerCase());
            const matchesStatus = showInactiveDesigners || designer.isActive;
            return matchesSearch && matchesStatus;
        });
    }, [designers, designerSearchTerm, showInactiveDesigners]);

    // Filter commissions
    const filteredCommissions = useMemo(() => {
        return commissions.filter(commission => {
            const matchesDesigner = selectedDesigner === 'all' || commission.designerId === selectedDesigner;
            const matchesStatus = selectedStatus === 'all' || 
                (selectedStatus === 'paid' && commission.isPaid) ||
                (selectedStatus === 'unpaid' && !commission.isPaid);
            
            let matchesDate = true;
            if (dateRange.start || dateRange.end) {
                const commissionDate = new Date(commission.calculatedAt);
                if (dateRange.start) {
                    matchesDate = matchesDate && commissionDate >= new Date(dateRange.start);
                }
                if (dateRange.end) {
                    matchesDate = matchesDate && commissionDate <= new Date(dateRange.end);
                }
            }
            
            return matchesDesigner && matchesStatus && matchesDate;
        });
    }, [commissions, selectedDesigner, selectedStatus, dateRange]);

    // Designer management functions
    const handleAddDesigner = () => {
        const newDesigner: Designer = {
            id: Date.now().toString(),
            name: '',
            email: '',
            phone: '',
            commissionType: 'percentage',
            commissionRate: 0,
            isActive: true,
            joinDate: new Date().toISOString(),
            totalCommissionEarned: 0
        };
        setDesigners(prev => [...prev, newDesigner]);
        setEditingDesigner(newDesigner);
        setIsAddingDesigner(true);
    };

    const handleSaveDesigner = (designer: Designer) => {
        setDesigners(prev => prev.map(d => d.id === designer.id ? designer : d));
        setEditingDesigner(null);
        setIsAddingDesigner(false);
    };

    const handleDeleteDesigner = (designerId: string) => {
        if (confirm('Are you sure you want to delete this designer?')) {
            setDesigners(prev => prev.filter(d => d.id !== designerId));
        }
    };

    const handleToggleDesignerStatus = (designerId: string) => {
        setDesigners(prev => prev.map(d => 
            d.id === designerId ? { ...d, isActive: !d.isActive } : d
        ));
    };

    // Commission management functions
    const handleMarkAsPaid = (commissionId: string) => {
        setCommissions(prev => prev.map(c => 
            c.id === commissionId ? { ...c, isPaid: true, paidAt: new Date().toISOString() } : c
        ));
    };

    const handleMarkAsUnpaid = (commissionId: string) => {
        setCommissions(prev => prev.map(c => 
            c.id === commissionId ? { ...c, isPaid: false, paidAt: undefined } : c
        ));
    };

    // Calculate commission totals
    const commissionTotals = useMemo(() => {
        const filtered = filteredCommissions;
        const total = filtered.reduce((sum, c) => sum + c.commissionAmount, 0);
        const paid = filtered.filter(c => c.isPaid).reduce((sum, c) => sum + c.commissionAmount, 0);
        const unpaid = total - paid;
        return { total, paid, unpaid };
    }, [filteredCommissions]);

    // Calculate actual earned amounts per designer from commissions
    const designerEarnings = useMemo(() => {
        const earnings: { [designerId: string]: number } = {};
        commissions.forEach(commission => {
            if (!earnings[commission.designerId]) {
                earnings[commission.designerId] = 0;
            }
            earnings[commission.designerId] += commission.commissionAmount;
        });
        return earnings;
    }, [commissions]);

    const tabButtonClass = (isActive: boolean) => 
        `px-6 py-3 font-medium text-sm rounded-lg transition-colors ${
            isActive
                ? isDarkTheme 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-blue-600 text-white'
                : isDarkTheme
                    ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }`;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <h1 className={`text-3xl font-bold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                    Designers
                </h1>
            </div>

            {/* Tab Navigation */}
            <div className="flex space-x-2">
                <button
                    onClick={() => setActiveTab('designers')}
                    className={tabButtonClass(activeTab === 'designers')}
                >
                    👥 Management
                </button>
                <button
                    onClick={() => setActiveTab('commissions')}
                    className={tabButtonClass(activeTab === 'commissions')}
                >
                    💰 Commission
                </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'designers' ? (
                /* DESIGNERS TAB */
                <div className="space-y-6">
                    {/* Designers Controls */}
                    <div className={`p-6 rounded-lg shadow-xl ${isDarkTheme ? 'bg-slate-800' : 'bg-white'}`}>
                        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
                            <h2 className={`text-xl font-semibold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                Team Management
                            </h2>
                            <button
                                onClick={handleAddDesigner}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                + Add Designer
                            </button>
                        </div>

                        {/* Search and Filters */}
                        <div className="flex flex-col md:flex-row gap-4 mb-6">
                            <div className="flex-1">
                                <input
                                    type="text"
                                    placeholder="Search designers..."
                                    value={designerSearchTerm}
                                    onChange={(e) => setDesignerSearchTerm(e.target.value)}
                                    className={`w-full px-4 py-2 rounded-lg border ${
                                        isDarkTheme
                                            ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400'
                                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                    }`}
                                />
                            </div>
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={showInactiveDesigners}
                                    onChange={(e) => setShowInactiveDesigners(e.target.checked)}
                                    className="rounded"
                                />
                                <span className={isDarkTheme ? 'text-slate-300' : 'text-gray-700'}>
                                    Show inactive designers
                                </span>
                            </label>
                        </div>

                        {/* Designers List */}
                        <div className="space-y-4">
                            {filteredDesigners.map(designer => (
                                <DesignerCard
                                    key={designer.id}
                                    designer={designer}
                                    isEditing={editingDesigner?.id === designer.id}
                                    onEdit={setEditingDesigner}
                                    onSave={handleSaveDesigner}
                                    onDelete={handleDeleteDesigner}
                                    onToggleStatus={handleToggleDesignerStatus}
                                    totalEarned={designerEarnings[designer.id] || 0}
                                    isDarkTheme={isDarkTheme}
                                />
                            ))}
                            {filteredDesigners.length === 0 && (
                                <div className={`text-center py-8 ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                                    No designers found
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                /* COMMISSIONS TAB */
                <div className="space-y-6">
                    {/* Commission Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className={`p-6 rounded-lg shadow-xl ${isDarkTheme ? 'bg-slate-800' : 'bg-white'}`}>
                            <h3 className={`text-lg font-semibold mb-2 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                Total Commission
                            </h3>
                            <p className="text-2xl font-bold text-blue-600">
                                BHD {commissionTotals.total.toFixed(3)}
                            </p>
                        </div>
                        <div className={`p-6 rounded-lg shadow-xl ${isDarkTheme ? 'bg-slate-800' : 'bg-white'}`}>
                            <h3 className={`text-lg font-semibold mb-2 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                Paid Commission
                            </h3>
                            <p className="text-2xl font-bold text-green-600">
                                BHD {commissionTotals.paid.toFixed(3)}
                            </p>
                        </div>
                        <div className={`p-6 rounded-lg shadow-xl ${isDarkTheme ? 'bg-slate-800' : 'bg-white'}`}>
                            <h3 className={`text-lg font-semibold mb-2 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                Unpaid Commission
                            </h3>
                            <p className="text-2xl font-bold text-red-600">
                                BHD {commissionTotals.unpaid.toFixed(3)}
                            </p>
                        </div>
                    </div>

                    {/* Commission Filters */}
                    <div className={`p-6 rounded-lg shadow-xl ${isDarkTheme ? 'bg-slate-800' : 'bg-white'}`}>
                        <h2 className={`text-xl font-semibold mb-4 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                            Commission Reports
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                            <select
                                value={selectedDesigner}
                                onChange={(e) => setSelectedDesigner(e.target.value)}
                                className={`px-4 py-2 rounded-lg border ${
                                    isDarkTheme
                                        ? 'bg-slate-700 border-slate-600 text-white'
                                        : 'bg-white border-gray-300 text-gray-900'
                                }`}
                            >
                                <option value="all">All Designers</option>
                                {designers.filter(d => d.isActive).map(designer => (
                                    <option key={designer.id} value={designer.id}>
                                        {designer.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className={`px-4 py-2 rounded-lg border ${
                                    isDarkTheme
                                        ? 'bg-slate-700 border-slate-600 text-white'
                                        : 'bg-white border-gray-300 text-gray-900'
                                }`}
                            >
                                <option value="all">All Status</option>
                                <option value="paid">Paid</option>
                                <option value="unpaid">Unpaid</option>
                            </select>

                            <input
                                type="date"
                                value={dateRange.start}
                                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                                className={`px-4 py-2 rounded-lg border ${
                                    isDarkTheme
                                        ? 'bg-slate-700 border-slate-600 text-white'
                                        : 'bg-white border-gray-300 text-gray-900'
                                }`}
                            />

                            <input
                                type="date"
                                value={dateRange.end}
                                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                                className={`px-4 py-2 rounded-lg border ${
                                    isDarkTheme
                                        ? 'bg-slate-700 border-slate-600 text-white'
                                        : 'bg-white border-gray-300 text-gray-900'
                                }`}
                            />
                        </div>

                        {/* Commission List */}
                        <div className="space-y-4">
                            {filteredCommissions.map(commission => (
                                <CommissionCard
                                    key={commission.id}
                                    commission={commission}
                                    designers={designers}
                                    savedQuotations={savedQuotations}
                                    onMarkAsPaid={handleMarkAsPaid}
                                    onMarkAsUnpaid={handleMarkAsUnpaid}
                                    isDarkTheme={isDarkTheme}
                                />
                            ))}
                            {filteredCommissions.length === 0 && (
                                <div className={`text-center py-8 ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                                    No commission records found
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Designer Card Component
interface DesignerCardProps {
    designer: Designer;
    isEditing: boolean;
    onEdit: (designer: Designer) => void;
    onSave: (designer: Designer) => void;
    onDelete: (designerId: string) => void;
    onToggleStatus: (designerId: string) => void;
    isDarkTheme: boolean;
    totalEarned: number;
}

const DesignerCard: React.FC<DesignerCardProps> = ({
    designer,
    isEditing,
    onEdit,
    onSave,
    onDelete,
    onToggleStatus,
    isDarkTheme,
    totalEarned
}) => {
    const [editData, setEditData] = useState(designer);

    const handleSave = () => {
        if (!editData.name.trim()) {
            alert('Designer name is required');
            return;
        }
        onSave(editData);
    };

    if (isEditing) {
        return (
            <div className={`p-4 rounded-lg border-2 border-blue-500 ${isDarkTheme ? 'bg-slate-700' : 'bg-gray-50'}`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <input
                        type="text"
                        placeholder="Designer Name*"
                        value={editData.name}
                        onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
                        className={`px-3 py-2 rounded border ${
                            isDarkTheme ? 'bg-slate-600 border-slate-500 text-white' : 'bg-white border-gray-300'
                        }`}
                    />
                    <input
                        type="email"
                        placeholder="Email"
                        value={editData.email}
                        onChange={(e) => setEditData(prev => ({ ...prev, email: e.target.value }))}
                        className={`px-3 py-2 rounded border ${
                            isDarkTheme ? 'bg-slate-600 border-slate-500 text-white' : 'bg-white border-gray-300'
                        }`}
                    />
                    <input
                        type="tel"
                        placeholder="Phone"
                        value={editData.phone}
                        onChange={(e) => setEditData(prev => ({ ...prev, phone: e.target.value }))}
                        className={`px-3 py-2 rounded border ${
                            isDarkTheme ? 'bg-slate-600 border-slate-500 text-white' : 'bg-white border-gray-300'
                        }`}
                    />
                    <div className="flex gap-2">
                        <select
                            value={editData.commissionType}
                            onChange={(e) => setEditData(prev => ({ ...prev, commissionType: e.target.value as 'percentage' | 'fixed' }))}
                            className={`flex-1 px-3 py-2 rounded border ${
                                isDarkTheme ? 'bg-slate-600 border-slate-500 text-white' : 'bg-white border-gray-300'
                            }`}
                        >
                            <option value="percentage">Percentage</option>
                            <option value="fixed">Fixed Amount</option>
                        </select>
                        <input
                            type="number"
                            placeholder={editData.commissionType === 'percentage' ? '%' : 'BHD'}
                            value={editData.commissionRate}
                            onChange={(e) => setEditData(prev => ({ ...prev, commissionRate: parseFloat(e.target.value) || 0 }))}
                            className={`w-24 px-3 py-2 rounded border ${
                                isDarkTheme ? 'bg-slate-600 border-slate-500 text-white' : 'bg-white border-gray-300'
                            }`}
                            step="0.1"
                            min="0"
                        />
                    </div>
                </div>
                <textarea
                    placeholder="Additional information (optional)"
                    value=""
                    onChange={(e) => {}}
                    className={`w-full px-3 py-2 rounded border mb-4 ${
                        isDarkTheme ? 'bg-slate-600 border-slate-500 text-white' : 'bg-white border-gray-300'
                    }`}
                    rows={2}
                    disabled
                />
                <div className="flex gap-2">
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                    >
                        Save
                    </button>
                    <button
                        onClick={() => onEdit(null)}
                        className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={`p-4 rounded-lg border ${
            designer.isActive 
                ? isDarkTheme ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-200'
                : isDarkTheme ? 'bg-slate-800 border-slate-700 opacity-75' : 'bg-gray-100 border-gray-300 opacity-75'
        }`}>
            <div className="flex justify-between items-start">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <h3 className={`font-semibold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                            {designer.name}
                        </h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                            designer.isActive 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                        }`}>
                            {designer.isActive ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                    <div className={`text-sm space-y-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-600'}`}>
                        {designer.email && <p>📧 {designer.email}</p>}
                        {designer.phone && <p>📱 {designer.phone}</p>}
                        <p>💰 {designer.commissionType === 'percentage' ? `${designer.commissionRate}%` : `BHD ${designer.fixedAmount?.toFixed(3) || '0.000'}`}</p>
                        <p>📅 Joined: {new Date(designer.joinDate).toLocaleDateString()}</p>
                        <p>💵 Total Earned: BHD {totalEarned.toFixed(3)}</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => onEdit(designer)}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                        Edit
                    </button>
                    <button
                        onClick={() => onToggleStatus(designer.id)}
                        className={`px-3 py-1 text-sm rounded ${
                            designer.isActive
                                ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                                : 'bg-green-600 text-white hover:bg-green-700'
                        }`}
                    >
                        {designer.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                        onClick={() => onDelete(designer.id)}
                        className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
};

// Commission Card Component
interface CommissionCardProps {
    commission: CommissionCalculation;
    designers: Designer[];
    savedQuotations: SavedQuotation[];
    onMarkAsPaid: (commissionId: string) => void;
    onMarkAsUnpaid: (commissionId: string) => void;
    isDarkTheme: boolean;
}

const CommissionCard: React.FC<CommissionCardProps> = ({
    commission,
    designers,
    savedQuotations,
    onMarkAsPaid,
    onMarkAsUnpaid,
    isDarkTheme
}) => {
    const designer = designers.find(d => d.id === commission.designerId);
    const quotation = savedQuotations.find(q => q.id === commission.quotationId);

    return (
        <div className={`p-4 rounded-lg border ${
            commission.isPaid
                ? isDarkTheme ? 'bg-green-900/20 border-green-700' : 'bg-green-50 border-green-200'
                : isDarkTheme ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-200'
        }`}>
            <div className="flex justify-between items-start">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <h3 className={`font-semibold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                            {designer?.name || 'Unknown Designer'}
                        </h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                            commission.isPaid
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                        }`}>
                            {commission.isPaid ? 'Paid' : 'Unpaid'}
                        </span>
                    </div>
                    <div className={`text-sm space-y-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-600'}`}>
                        <p>🧾 Quotation: {quotation?.quotationNumber || 'Unknown'}</p>
                        <p>👤 Client: {quotation?.clientDetails.name || 'Unknown'}</p>
                        <p>💰 Commission: BHD {commission.commissionAmount.toFixed(3)}</p>
                        <p>📊 Rate: {commission.commissionType === 'percentage' ? `${commission.commissionRate}%` : `BHD ${commission.commissionRate.toFixed(3)}`}</p>
                        <p>📅 Calculated: {new Date(commission.calculatedAt).toLocaleDateString()}</p>
                        {commission.isPaid && commission.paidAt && (
                            <p>✅ Paid: {new Date(commission.paidAt).toLocaleDateString()}</p>
                        )}
                    </div>
                </div>
                <div className="flex gap-2">
                    {commission.isPaid ? (
                        <button
                            onClick={() => onMarkAsUnpaid(commission.id)}
                            className="px-3 py-1 text-sm bg-yellow-600 text-white rounded hover:bg-yellow-700"
                        >
                            Mark Unpaid
                        </button>
                    ) : (
                        <button
                            onClick={() => onMarkAsPaid(commission.id)}
                            className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                        >
                            Mark Paid
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
