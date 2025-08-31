import React from 'react';
import type { ProductOption } from '../types';

interface RecentFabricsProps {
    recentFabrics: ProductOption[];
    recentSheers: ProductOption[];
    onSelectFabric: (fabricId: string) => void;
    onSelectSheer: (sheerId: string) => void;
    isDarkTheme?: boolean;
}

export const RecentFabrics: React.FC<RecentFabricsProps> = ({
    recentFabrics,
    recentSheers,
    onSelectFabric,
    onSelectSheer,
    isDarkTheme = true
}) => {
    if (recentFabrics.length === 0 && recentSheers.length === 0) {
        return null;
    }

    const formatPrice = (price: number) => {
        return `${price.toFixed(2)} BHD`;
    };

    return (
        <div className={`mb-4 p-4 rounded-lg border ${
            isDarkTheme 
                ? 'bg-slate-800/50 border-slate-600' 
                : 'bg-gray-50 border-gray-200'
        }`}>
            <h3 className={`text-sm font-medium mb-3 ${
                isDarkTheme ? 'text-slate-300' : 'text-gray-700'
            }`}>
                Recently Used
            </h3>

            {recentFabrics.length > 0 && (
                <div className="mb-3">
                    <h4 className={`text-xs font-medium mb-2 ${
                        isDarkTheme ? 'text-slate-400' : 'text-gray-600'
                    }`}>
                        Fabrics
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {recentFabrics.slice(0, 5).map(fabric => (
                            <button
                                key={fabric.id}
                                onClick={() => onSelectFabric(fabric.id)}
                                className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                                    isDarkTheme
                                        ? 'bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600'
                                        : 'bg-white border-gray-300 text-gray-700 hover:bg-blue-50 hover:border-blue-300'
                                }`}
                            >
                                <div className="font-medium">{fabric.name}</div>
                                <div className={`text-xs ${
                                    isDarkTheme ? 'text-slate-400' : 'text-gray-500'
                                }`}>
                                    {formatPrice(fabric.price)}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {recentSheers.length > 0 && (
                <div>
                    <h4 className={`text-xs font-medium mb-2 ${
                        isDarkTheme ? 'text-slate-400' : 'text-gray-600'
                    }`}>
                        Sheers
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {recentSheers.slice(0, 5).map(sheer => (
                            <button
                                key={sheer.id}
                                onClick={() => onSelectSheer(sheer.id)}
                                className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                                    isDarkTheme
                                        ? 'bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600'
                                        : 'bg-white border-gray-300 text-gray-700 hover:bg-green-50 hover:border-green-300'
                                }`}
                            >
                                <div className="font-medium">{sheer.name}</div>
                                <div className={`text-xs ${
                                    isDarkTheme ? 'text-slate-400' : 'text-gray-500'
                                }`}>
                                    {formatPrice(sheer.price)}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
