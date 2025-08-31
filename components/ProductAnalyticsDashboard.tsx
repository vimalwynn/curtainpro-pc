import React, { useMemo } from 'react';
import type { ProductOption } from '../types';

interface ProductAnalyticsDashboardProps {
    products: ProductOption[];
    isDarkTheme?: boolean;
}

export const ProductAnalyticsDashboard: React.FC<ProductAnalyticsDashboardProps> = ({
    products,
    isDarkTheme = true
}) => {
    const analytics = useMemo(() => {
        const validProducts = products.filter(p => p.id !== 'none');
        
        // Category breakdown
        const categoryStats = validProducts.reduce((acc, product) => {
            acc[product.category] = (acc[product.category] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        // Price analysis
        const prices = validProducts.map(p => p.price);
        const avgPrice = prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;
        const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
        const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;

        // Price ranges
        const priceRanges = {
            'Under 10 BHD': validProducts.filter(p => p.price < 10).length,
            '10-25 BHD': validProducts.filter(p => p.price >= 10 && p.price < 25).length,
            '25-50 BHD': validProducts.filter(p => p.price >= 25 && p.price < 50).length,
            'Over 50 BHD': validProducts.filter(p => p.price >= 50).length,
        };

        // Discount analysis
        const discountedProducts = validProducts.filter(p => p.discountPrice && p.discountPrice > 0);
        const avgDiscount = discountedProducts.length > 0 
            ? discountedProducts.reduce((acc, p) => acc + ((p.price - (p.discountPrice || 0)) / p.price) * 100, 0) / discountedProducts.length
            : 0;

        return {
            totalProducts: validProducts.length,
            categoryStats,
            avgPrice,
            minPrice,
            maxPrice,
            priceRanges,
            discountedProducts: discountedProducts.length,
            avgDiscount
        };
    }, [products]);

    const StatCard: React.FC<{ title: string; value: string | number; icon: string; color?: string }> = ({ 
        title, 
        value, 
        icon, 
        color = isDarkTheme ? 'text-blue-400' : 'text-blue-600' 
    }) => (
        <div className={`rounded-lg border p-4 ${
            isDarkTheme 
                ? 'bg-slate-800 border-slate-600' 
                : 'bg-white border-gray-200'
        }`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className={`text-sm font-medium ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`}>
                        {title}
                    </p>
                    <p className={`text-2xl font-bold ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                        {typeof value === 'number' && title.includes('Price') ? `${value.toFixed(2)} BHD` : value}
                    </p>
                </div>
                <div className={`text-3xl ${color}`}>
                    {icon}
                </div>
            </div>
        </div>
    );

    const ProgressBar: React.FC<{ label: string; value: number; total: number; color?: string }> = ({ 
        label, 
        value, 
        total, 
        color = isDarkTheme ? 'bg-blue-500' : 'bg-blue-600' 
    }) => {
        const percentage = total > 0 ? (value / total) * 100 : 0;
        
        return (
            <div className="space-y-1">
                <div className="flex justify-between text-sm">
                    <span className={isDarkTheme ? 'text-slate-300' : 'text-gray-700'}>{label}</span>
                    <span className={isDarkTheme ? 'text-slate-400' : 'text-gray-500'}>{value}</span>
                </div>
                <div className={`w-full rounded-full h-2 ${isDarkTheme ? 'bg-slate-700' : 'bg-gray-200'}`}>
                    <div 
                        className={`h-2 rounded-full transition-all duration-300 ${color}`}
                        style={{ width: `${percentage}%` }}
                    />
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Total Products"
                    value={analytics.totalProducts}
                    icon="📦"
                    color={isDarkTheme ? 'text-blue-400' : 'text-blue-600'}
                />
                <StatCard
                    title="Average Price"
                    value={analytics.avgPrice}
                    icon="💰"
                    color={isDarkTheme ? 'text-green-400' : 'text-green-600'}
                />
                <StatCard
                    title="Price Range"
                    value={`${analytics.minPrice.toFixed(2)} - ${analytics.maxPrice.toFixed(2)} BHD`}
                    icon="📊"
                    color={isDarkTheme ? 'text-purple-400' : 'text-purple-600'}
                />
                <StatCard
                    title="Discounted Items"
                    value={`${analytics.discountedProducts} (${analytics.avgDiscount.toFixed(1)}% avg)`}
                    icon="🏷️"
                    color={isDarkTheme ? 'text-orange-400' : 'text-orange-600'}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category Breakdown */}
                <div className={`rounded-lg border p-6 ${
                    isDarkTheme 
                        ? 'bg-slate-800 border-slate-600' 
                        : 'bg-white border-gray-200'
                }`}>
                    <h3 className={`text-lg font-semibold mb-4 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                        Products by Category
                    </h3>
                    <div className="space-y-3">
                        {Object.entries(analytics.categoryStats).map(([category, count]) => (
                            <ProgressBar
                                key={category}
                                label={category}
                                value={count}
                                total={analytics.totalProducts}
                                color={getCategoryColor(category, isDarkTheme)}
                            />
                        ))}
                    </div>
                </div>

                {/* Price Distribution */}
                <div className={`rounded-lg border p-6 ${
                    isDarkTheme 
                        ? 'bg-slate-800 border-slate-600' 
                        : 'bg-white border-gray-200'
                }`}>
                    <h3 className={`text-lg font-semibold mb-4 ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                        Price Distribution
                    </h3>
                    <div className="space-y-3">
                        {Object.entries(analytics.priceRanges).map(([range, count]) => (
                            <ProgressBar
                                key={range}
                                label={range}
                                value={count}
                                total={analytics.totalProducts}
                                color={getPriceRangeColor(range, isDarkTheme)}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const getCategoryColor = (category: string, isDarkTheme: boolean) => {
    const colors = {
        'Fabric': isDarkTheme ? 'bg-blue-500' : 'bg-blue-600',
        'Sheer': isDarkTheme ? 'bg-green-500' : 'bg-green-600',
        'Blackout': isDarkTheme ? 'bg-purple-500' : 'bg-purple-600',
        'Blinds': isDarkTheme ? 'bg-orange-500' : 'bg-orange-600',
        'Motor': isDarkTheme ? 'bg-red-500' : 'bg-red-600',
        'Accessory': isDarkTheme ? 'bg-gray-500' : 'bg-gray-600',
    };
    return colors[category as keyof typeof colors] || (isDarkTheme ? 'bg-gray-500' : 'bg-gray-600');
};

const getPriceRangeColor = (range: string, isDarkTheme: boolean) => {
    if (range.includes('Under')) return isDarkTheme ? 'bg-green-500' : 'bg-green-600';
    if (range.includes('10-25')) return isDarkTheme ? 'bg-yellow-500' : 'bg-yellow-600';
    if (range.includes('25-50')) return isDarkTheme ? 'bg-orange-500' : 'bg-orange-600';
    return isDarkTheme ? 'bg-red-500' : 'bg-red-600';
};
