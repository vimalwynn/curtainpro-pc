import React, { useState, useMemo } from 'react';
import type { ProductOption, ProductCategory } from '../types';

interface ProductSearchFiltersProps {
    products: ProductOption[];
    onFilterChange: (filtered: ProductOption[]) => void;
    isDarkTheme?: boolean;
}

export const ProductSearchFilters: React.FC<ProductSearchFiltersProps> = ({
    products,
    onFilterChange,
    isDarkTheme = true
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({ min: 0, max: 1000 });
    const [showFilters, setShowFilters] = useState(false);
    const [sortBy, setSortBy] = useState<'name' | 'price' | 'recent'>('name');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

    // Calculate price range from products
    const productPriceRange = useMemo(() => {
        const validProducts = products.filter(p => p.id !== 'none');
        if (validProducts.length === 0) return { min: 0, max: 1000 };
        
        const prices = validProducts.map(p => p.price);
        return {
            min: Math.floor(Math.min(...prices)),
            max: Math.ceil(Math.max(...prices))
        };
    }, [products]);

    // Filter and sort products
    const filteredProducts = useMemo(() => {
        let filtered = products.filter(product => {
            if (product.id === 'none') return false;
            
            // Search term filter
            if (searchTerm && !product.name.toLowerCase().includes(searchTerm.toLowerCase())) {
                return false;
            }
            
            // Price range filter
            if (product.price < priceRange.min || product.price > priceRange.max) {
                return false;
            }
            
            return true;
        });

        // Sort products
        filtered.sort((a, b) => {
            let comparison = 0;
            
            switch (sortBy) {
                case 'name':
                    comparison = a.name.localeCompare(b.name);
                    break;
                case 'price':
                    comparison = a.price - b.price;
                    break;
                case 'recent':
                    // Assuming newer products have higher timestamps in their IDs
                    comparison = b.id.localeCompare(a.id);
                    break;
            }
            
            return sortOrder === 'asc' ? comparison : -comparison;
        });

        return filtered;
    }, [products, searchTerm, priceRange, sortBy, sortOrder]);

    // Update parent component when filtered products change
    React.useEffect(() => {
        onFilterChange(filteredProducts);
    }, [filteredProducts, onFilterChange]);

    const clearFilters = () => {
        setSearchTerm('');
        setPriceRange({ min: productPriceRange.min, max: productPriceRange.max });
        setSortBy('name');
        setSortOrder('asc');
    };

    const sharedInputClass = `w-full border rounded-md shadow-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${isDarkTheme
        ? 'bg-slate-700/50 border-slate-600 text-white placeholder-slate-400'
        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
    }`;

    const sharedSelectClass = `${sharedInputClass} appearance-none`;

    return (
        <div className={`rounded-lg border p-4 space-y-4 ${
            isDarkTheme 
                ? 'bg-slate-800/50 border-slate-600' 
                : 'bg-gray-50 border-gray-200'
        }`}>
            {/* Search Bar */}
            <div className="relative">
                <div className="relative">
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search products..."
                        className={`${sharedInputClass} pl-10`}
                    />
                    <div className={`absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none ${
                        isDarkTheme ? 'text-slate-400' : 'text-gray-400'
                    }`}>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="flex items-center justify-between text-sm">
                <span className={isDarkTheme ? 'text-slate-300' : 'text-gray-700'}>
                    {filteredProducts.length} of {products.filter(p => p.id !== 'none').length} products
                </span>
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`px-3 py-1 rounded-md text-sm transition-colors ${
                        isDarkTheme
                            ? 'bg-slate-600 text-slate-300 hover:bg-slate-500'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                    {showFilters ? 'Hide Filters' : 'Show Filters'}
                </button>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
                <div className="space-y-4 pt-4 border-t border-slate-600">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Price Range */}
                        <div className="space-y-2">
                            <label className={`text-sm font-medium ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                Price Range (BHD)
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    value={priceRange.min}
                                    onChange={(e) => setPriceRange(prev => ({ ...prev, min: Number(e.target.value) || 0 }))}
                                    placeholder="Min"
                                    className={`${sharedInputClass} text-sm`}
                                    min={0}
                                />
                                <input
                                    type="number"
                                    value={priceRange.max}
                                    onChange={(e) => setPriceRange(prev => ({ ...prev, max: Number(e.target.value) || 1000 }))}
                                    placeholder="Max"
                                    className={`${sharedInputClass} text-sm`}
                                    min={0}
                                />
                            </div>
                            <div className={`text-xs ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                                Range: {productPriceRange.min} - {productPriceRange.max} BHD
                            </div>
                        </div>

                        {/* Sort By */}
                        <div className="space-y-2">
                            <label className={`text-sm font-medium ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                Sort By
                            </label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as 'name' | 'price' | 'recent')}
                                className={`${sharedSelectClass} text-sm`}
                            >
                                <option value="name">Name</option>
                                <option value="price">Price</option>
                                <option value="recent">Recently Added</option>
                            </select>
                        </div>

                        {/* Sort Order */}
                        <div className="space-y-2">
                            <label className={`text-sm font-medium ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                Order
                            </label>
                            <select
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                                className={`${sharedSelectClass} text-sm`}
                            >
                                <option value="asc">Ascending</option>
                                <option value="desc">Descending</option>
                            </select>
                        </div>

                        {/* Clear Filters */}
                        <div className="space-y-2">
                            <label className={`text-sm font-medium ${isDarkTheme ? 'text-slate-300' : 'text-gray-700'}`}>
                                Actions
                            </label>
                            <button
                                onClick={clearFilters}
                                className={`w-full px-3 py-2 text-sm rounded-md transition-colors ${
                                    isDarkTheme
                                        ? 'bg-slate-600 text-slate-300 hover:bg-slate-500'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                Clear Filters
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
