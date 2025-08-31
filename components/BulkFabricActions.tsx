import React, { useState } from 'react';
import type { ProductOption } from '../types';
import { FabricSelector } from './FabricSelector';

interface BulkFabricActionsProps {
    selectedItems: number[];
    fabricOptions: ProductOption[];
    sheerOptions: ProductOption[];
    onApplyToSelected: (field: 'fabricId' | 'sheerId', value: string) => void;
    isDarkTheme?: boolean;
}

export const BulkFabricActions: React.FC<BulkFabricActionsProps> = ({
    selectedItems,
    fabricOptions,
    sheerOptions,
    onApplyToSelected,
    isDarkTheme = true
}) => {
    const [bulkFabricId, setBulkFabricId] = useState('');
    const [bulkSheerId, setBulkSheerId] = useState('');
    const [isExpanded, setIsExpanded] = useState(false);

    const handleApplyFabric = () => {
        if (bulkFabricId && selectedItems.length > 0) {
            onApplyToSelected('fabricId', bulkFabricId);
            setBulkFabricId('');
        }
    };

    const handleApplySheer = () => {
        if (bulkSheerId && selectedItems.length > 0) {
            onApplyToSelected('sheerId', bulkSheerId);
            setBulkSheerId('');
        }
    };

    if (selectedItems.length === 0) {
        return null;
    }

    return (
        <div className={`mb-4 p-4 rounded-lg border ${
            isDarkTheme 
                ? 'bg-blue-900/20 border-blue-700/50' 
                : 'bg-blue-50 border-blue-200'
        }`}>
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${
                        isDarkTheme ? 'text-blue-300' : 'text-blue-700'
                    }`}>
                        Bulk Actions
                    </span>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${
                        isDarkTheme 
                            ? 'bg-blue-800 text-blue-200' 
                            : 'bg-blue-100 text-blue-800'
                    }`}>
                        {selectedItems.length} selected
                    </span>
                </div>
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className={`text-xs px-2 py-1 rounded ${
                        isDarkTheme
                            ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                            : 'bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                >
                    {isExpanded ? 'Hide' : 'Show'} Options
                </button>
            </div>

            {isExpanded && (
                <div className="space-y-3">
                    {/* Bulk Fabric Selection */}
                    <div>
                        <label className={`block text-xs font-medium mb-1 ${
                            isDarkTheme ? 'text-slate-400' : 'text-gray-600'
                        }`}>
                            Apply Fabric to Selected Items
                        </label>
                        <div className="flex gap-2">
                            <div className="flex-1">
                                <FabricSelector
                                    value={bulkFabricId}
                                    options={fabricOptions}
                                    onChange={setBulkFabricId}
                                    placeholder="Select fabric to apply..."
                                    isDarkTheme={isDarkTheme}
                                    showDetails={true}
                                />
                            </div>
                            <button
                                onClick={handleApplyFabric}
                                disabled={!bulkFabricId}
                                className={`px-4 py-2 text-xs rounded-md font-medium transition-colors ${
                                    bulkFabricId
                                        ? isDarkTheme
                                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                                            : 'bg-blue-600 text-white hover:bg-blue-700'
                                        : isDarkTheme
                                            ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                                            : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                }`}
                            >
                                Apply Fabric
                            </button>
                        </div>
                    </div>

                    {/* Bulk Sheer Selection */}
                    <div>
                        <label className={`block text-xs font-medium mb-1 ${
                            isDarkTheme ? 'text-slate-400' : 'text-gray-600'
                        }`}>
                            Apply Sheer to Selected Items
                        </label>
                        <div className="flex gap-2">
                            <div className="flex-1">
                                <FabricSelector
                                    value={bulkSheerId}
                                    options={sheerOptions}
                                    onChange={setBulkSheerId}
                                    placeholder="Select sheer to apply..."
                                    isDarkTheme={isDarkTheme}
                                    showDetails={true}
                                />
                            </div>
                            <button
                                onClick={handleApplySheer}
                                disabled={!bulkSheerId}
                                className={`px-4 py-2 text-xs rounded-md font-medium transition-colors ${
                                    bulkSheerId
                                        ? isDarkTheme
                                            ? 'bg-green-600 text-white hover:bg-green-700'
                                            : 'bg-green-600 text-white hover:bg-green-700'
                                        : isDarkTheme
                                            ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                                            : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                }`}
                            >
                                Apply Sheer
                            </button>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex gap-2 pt-2 border-t border-slate-600/30">
                        <button
                            onClick={() => onApplyToSelected('fabricId', 'none')}
                            className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                                isDarkTheme
                                    ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            Clear Fabrics
                        </button>
                        <button
                            onClick={() => onApplyToSelected('sheerId', 'none')}
                            className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                                isDarkTheme
                                    ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                        >
                            Clear Sheers
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
