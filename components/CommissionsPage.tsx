import React, { useState, useMemo } from 'react';
import type { Designer, CommissionCalculation, SavedQuotation } from '../types';

interface CommissionsPageProps {
    designers: Designer[];
    commissions: CommissionCalculation[];
    setCommissions: React.Dispatch<React.SetStateAction<CommissionCalculation[]>>;
    savedQuotations: SavedQuotation[];
    isDarkTheme: boolean;
}

export const CommissionsPage: React.FC<CommissionsPageProps> = ({
    designers,
    commissions,
    setCommissions,
    savedQuotations,
    isDarkTheme
}) => {
    const [selectedDesigner, setSelectedDesigner] = useState<string>('all');
    const [selectedStatus, setSelectedStatus] = useState<string>('all'); // all, paid, unpaid
    const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
        start: '',
        end: ''
    });

    // Filter commissions based on selected criteria
    const filteredCommissions = useMemo(() => {
        return commissions.filter(commission => {
            const matchesDesigner = selectedDesigner === 'all' || commission.designerId === selectedDesigner;
            const matchesStatus = selectedStatus === 'all' || 
                (selectedStatus === 'paid' && commission.isPaid) ||
                (selectedStatus === 'unpaid' && !commission.isPaid);
            
            let matchesDate = true;
            if (dateRange.start || dateRange.end) {
                const commissionDate = new Date(commission.calculatedDate);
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

    // Calculate summary statistics
    const summaryStats = useMemo(() => {
        const totalCommissions = filteredCommissions.reduce((sum, c) => sum + c.commissionAmount, 0);
        const paidCommissions = filteredCommissions.filter(c => c.isPaid).reduce((sum, c) => sum + c.commissionAmount, 0);
        const unpaidCommissions = totalCommissions - paidCommissions;
        
        return {
            total: totalCommissions,
            paid: paidCommissions,
            unpaid: unpaidCommissions,
            count: filteredCommissions.length
        };
    }, [filteredCommissions]);

    const handleMarkPaid = (commissionId: string) => {
        setCommissions(prev => prev.map(c => 
            c.quotationId === commissionId ? { 
                ...c, 
                isPaid: true, 
                paidDate: new Date().toISOString() 
            } : c
        ));
    };

    const handleMarkUnpaid = (commissionId: string) => {
        setCommissions(prev => prev.map(c => 
            c.quotationId === commissionId ? { 
                ...c, 
                isPaid: false, 
                paidDate: undefined 
            } : c
        ));
    };

    const handleCalculateCommissions = () => {
        // Calculate commissions for quotations that don't have them yet
        const newCommissions: CommissionCalculation[] = [];
        
        savedQuotations.forEach(quotation => {
            if (quotation.designerId && !quotation.commissionCalculated) {
                const designer = designers.find(d => d.id === quotation.designerId);
                if (designer && designer.isActive) {
                    let commissionAmount = 0;
                    
                    switch (designer.commissionType) {
                        case 'percentage':
                            commissionAmount = (quotation.grandTotal * designer.commissionRate) / 100;
                            break;
                        case 'fixed-per-quotation':
                            commissionAmount = designer.fixedAmount || 0;
                            break;
                        case 'fixed-per-item':
                            commissionAmount = (designer.fixedAmount || 0) * quotation.items.length;
                            break;
                    }
                    
                    const commission: CommissionCalculation = {
                        designerId: designer.id,
                        designerName: designer.name,
                        quotationId: quotation.id,
                        quotationNumber: quotation.quotationNumber,
                        quotationTotal: quotation.grandTotal,
                        commissionAmount,
                        commissionRate: designer.commissionRate,
                        commissionType: designer.commissionType,
                        itemCount: quotation.items.length,
                        calculatedDate: new Date().toISOString(),
                        isPaid: false
                    };
                    
                    newCommissions.push(commission);
                }
            }
        });
        
        if (newCommissions.length > 0) {
            setCommissions(prev => [...prev, ...newCommissions]);
            alert(`Calculated commissions for ${newCommissions.length} quotations.`);
        } else {
            alert('No new commissions to calculate.');
        }
    };

    const formatCurrency = (amount: number) => {
        return amount.toLocaleString('en-US', { style: 'currency', currency: 'BHD', minimumFractionDigits: 3 });
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    const containerClass = `min-h-screen transition-colors duration-200 ${
        isDarkTheme ? 'bg-slate-900' : 'bg-gray-50'
    }`;

    const cardClass = `rounded-lg shadow-sm border transition-all duration-200 ${
        isDarkTheme 
            ? 'bg-slate-800/50 border-slate-700' 
            : 'bg-white border-gray-200'
    }`;

    const inputClass = `px-3 py-2 border rounded-md transition-colors ${
        isDarkTheme
            ? 'bg-slate-700/50 border-slate-600 text-white focus:border-blue-500'
            : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`;

    const buttonClass = `px-4 py-2 rounded-md font-medium transition-all duration-200 ${
        isDarkTheme
            ? 'bg-blue-600 hover:bg-blue-700 text-white'
            : 'bg-blue-600 hover:bg-blue-700 text-white'
    }`;

    return (
        <div className={containerClass}>
            <div className="p-6">
                {/* Header */}
                <div className={`${cardClass} p-6 mb-6`}>
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <h1 className={`text-2xl font-bold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                Commission Management
                            </h1>
                            <p className={`text-sm mt-1 ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                                Track and manage designer commissions
                            </p>
                        </div>
                        <button
                            onClick={handleCalculateCommissions}
                            className={buttonClass}
                        >
                            Calculate New Commissions
                        </button>
                    </div>

                    {/* Summary Statistics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className={`p-4 rounded-lg ${isDarkTheme ? 'bg-slate-700/50' : 'bg-blue-50'}`}>
                            <div className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-blue-600'}`}>
                                Total Commissions
                            </div>
                            <div className={`text-xl font-bold ${isDarkTheme ? 'text-white' : 'text-blue-900'}`}>
                                {formatCurrency(summaryStats.total)}
                            </div>
                        </div>
                        <div className={`p-4 rounded-lg ${isDarkTheme ? 'bg-slate-700/50' : 'bg-green-50'}`}>
                            <div className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-green-600'}`}>
                                Paid Commissions
                            </div>
                            <div className={`text-xl font-bold ${isDarkTheme ? 'text-green-400' : 'text-green-900'}`}>
                                {formatCurrency(summaryStats.paid)}
                            </div>
                        </div>
                        <div className={`p-4 rounded-lg ${isDarkTheme ? 'bg-slate-700/50' : 'bg-yellow-50'}`}>
                            <div className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-yellow-600'}`}>
                                Unpaid Commissions
                            </div>
                            <div className={`text-xl font-bold ${isDarkTheme ? 'text-yellow-400' : 'text-yellow-900'}`}>
                                {formatCurrency(summaryStats.unpaid)}
                            </div>
                        </div>
                        <div className={`p-4 rounded-lg ${isDarkTheme ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
                            <div className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                                Total Records
                            </div>
                            <div className={`text-xl font-bold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                {summaryStats.count}
                            </div>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                Designer
                            </label>
                            <select
                                value={selectedDesigner}
                                onChange={(e) => setSelectedDesigner(e.target.value)}
                                className={inputClass}
                            >
                                <option value="all">All Designers</option>
                                {designers.map(designer => (
                                    <option key={designer.id} value={designer.id}>
                                        {designer.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                Status
                            </label>
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className={inputClass}
                            >
                                <option value="all">All Status</option>
                                <option value="paid">Paid</option>
                                <option value="unpaid">Unpaid</option>
                            </select>
                        </div>
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                Start Date
                            </label>
                            <input
                                type="date"
                                value={dateRange.start}
                                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                End Date
                            </label>
                            <input
                                type="date"
                                value={dateRange.end}
                                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                                className={inputClass}
                            />
                        </div>
                    </div>
                </div>

                {/* Commissions Table */}
                <div className={cardClass}>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className={`border-b ${isDarkTheme ? 'border-slate-700' : 'border-gray-200'}`}>
                                    <th className={`text-left p-4 font-medium ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                        Designer
                                    </th>
                                    <th className={`text-left p-4 font-medium ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                        Quotation
                                    </th>
                                    <th className={`text-left p-4 font-medium ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                        Quotation Total
                                    </th>
                                    <th className={`text-left p-4 font-medium ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                        Commission
                                    </th>
                                    <th className={`text-left p-4 font-medium ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                        Type/Rate
                                    </th>
                                    <th className={`text-left p-4 font-medium ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                        Date
                                    </th>
                                    <th className={`text-left p-4 font-medium ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                        Status
                                    </th>
                                    <th className={`text-left p-4 font-medium ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCommissions.map((commission) => (
                                    <tr 
                                        key={`${commission.quotationId}-${commission.designerId}`}
                                        className={`border-b ${isDarkTheme ? 'border-slate-700 hover:bg-slate-700/30' : 'border-gray-200 hover:bg-gray-50'}`}
                                    >
                                        <td className={`p-4 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                            {commission.designerName}
                                        </td>
                                        <td className={`p-4 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                            {commission.quotationNumber}
                                        </td>
                                        <td className={`p-4 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                            {formatCurrency(commission.quotationTotal)}
                                        </td>
                                        <td className={`p-4 font-medium ${isDarkTheme ? 'text-green-400' : 'text-green-600'}`}>
                                            {formatCurrency(commission.commissionAmount)}
                                        </td>
                                        <td className={`p-4 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                            {commission.commissionType === 'percentage' 
                                                ? `${commission.commissionRate}%`
                                                : commission.commissionType === 'fixed-per-quotation'
                                                    ? 'Fixed/Quotation'
                                                    : `Fixed/Item (${commission.itemCount} items)`
                                            }
                                        </td>
                                        <td className={`p-4 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                            {formatDate(commission.calculatedDate)}
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                commission.isPaid
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                                {commission.isPaid ? 'Paid' : 'Unpaid'}
                                            </span>
                                            {commission.isPaid && commission.paidDate && (
                                                <div className={`text-xs mt-1 ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                                                    {formatDate(commission.paidDate)}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            {commission.isPaid ? (
                                                <button
                                                    onClick={() => handleMarkUnpaid(commission.quotationId)}
                                                    className={`px-3 py-1 text-xs rounded-md transition-colors ${
                                                        isDarkTheme
                                                            ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                                                            : 'bg-yellow-600 hover:bg-yellow-700 text-white'
                                                    }`}
                                                >
                                                    Mark Unpaid
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => handleMarkPaid(commission.quotationId)}
                                                    className={`px-3 py-1 text-xs rounded-md transition-colors ${
                                                        isDarkTheme
                                                            ? 'bg-green-600 hover:bg-green-700 text-white'
                                                            : 'bg-green-600 hover:bg-green-700 text-white'
                                                    }`}
                                                >
                                                    Mark Paid
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredCommissions.length === 0 && (
                            <div className="p-8 text-center">
                                <div className={`text-lg font-medium mb-2 ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                    No commissions found
                                </div>
                                <p className={`text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                                    Try adjusting your filters or calculate new commissions
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
