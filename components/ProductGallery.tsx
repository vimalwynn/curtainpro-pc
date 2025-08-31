import React, { useState, useMemo } from 'react';
import type { ProductOption } from '../types';

interface ProductCardProps {
    product: ProductOption;
    onEdit: (product: ProductOption) => void;
    onDelete: (id: string) => void;
    isDarkTheme?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onEdit, onDelete, isDarkTheme = true }) => {
    const [imageError, setImageError] = useState(false);
    
    const getCategoryColor = (category: string) => {
        const colors = {
            'Fabric': isDarkTheme ? 'bg-blue-900/20 text-blue-300 border-blue-700' : 'bg-blue-100 text-blue-700 border-blue-300',
            'Sheer': isDarkTheme ? 'bg-green-900/20 text-green-300 border-green-700' : 'bg-green-100 text-green-700 border-green-300',
            'Blackout': isDarkTheme ? 'bg-purple-900/20 text-purple-300 border-purple-700' : 'bg-purple-100 text-purple-700 border-purple-300',
            'Blinds': isDarkTheme ? 'bg-orange-900/20 text-orange-300 border-orange-700' : 'bg-orange-100 text-orange-700 border-orange-300',
            'Motor': isDarkTheme ? 'bg-red-900/20 text-red-300 border-red-700' : 'bg-red-100 text-red-700 border-red-300',
            'Accessory': isDarkTheme ? 'bg-gray-700/20 text-gray-300 border-gray-600' : 'bg-gray-100 text-gray-700 border-gray-300',
        };
        return colors[category as keyof typeof colors] || (isDarkTheme ? 'bg-gray-700/20 text-gray-300' : 'bg-gray-100 text-gray-700');
    };

    const formatPrice = (price: number) => {
        return `${price.toFixed(2)} BHD`;
    };

    return (
        <div className={`rounded-lg border p-4 hover:shadow-lg transition-all duration-200 ${
            isDarkTheme 
                ? 'bg-slate-800 border-slate-600 hover:border-slate-500' 
                : 'bg-white border-gray-200 hover:border-gray-300'
        }`}>
            {/* Product Image */}
            <div className={`w-full h-32 rounded-lg mb-3 flex items-center justify-center ${
                isDarkTheme ? 'bg-slate-700' : 'bg-gray-100'
            }`}>
                {!imageError ? (
                    <img
                        src={`/product-images/${product.id}.jpg`}
                        alt={product.name}
                        className="w-full h-full object-cover rounded-lg"
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <div className={`text-4xl ${isDarkTheme ? 'text-slate-500' : 'text-gray-400'}`}>
                        {product.category === 'Fabric' && '🧵'}
                        {product.category === 'Sheer' && '🪟'}
                        {product.category === 'Blackout' && '🌙'}
                        {product.category === 'Blinds' && '🏠'}
                        {product.category === 'Motor' && '⚡'}
                        {product.category === 'Accessory' && '🔧'}
                    </div>
                )}
            </div>

            {/* Product Info */}
            <div className="space-y-2">
                <div className="flex items-start justify-between">
                    <h3 className={`font-semibold text-sm ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                        {product.name}
                    </h3>
                    <span className={`text-xs px-2 py-1 rounded-full border ${getCategoryColor(product.category)}`}>
                        {product.category}
                    </span>
                </div>

                <div className="flex items-center justify-between">
                    <div>
                        <div className={`text-lg font-bold ${isDarkTheme ? 'text-green-400' : 'text-green-600'}`}>
                            {formatPrice(product.price)}
                        </div>
                        {product.discountPrice && product.discountPrice > 0 && (
                            <div className={`text-sm line-through ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                                {formatPrice(product.discountPrice)}
                            </div>
                        )}
                        <div className={`text-xs ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                            per {product.unit.replace('per-', '')}
                        </div>
                    </div>
                </div>

                {product.fabricWidth && (
                    <div className={`text-xs ${isDarkTheme ? 'text-slate-300' : 'text-gray-600'}`}>
                        Width: {product.fabricWidth}m
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2 mt-3">
                    <button
                        onClick={() => onEdit(product)}
                        className={`flex-1 px-3 py-1.5 text-xs rounded-md transition-colors ${
                            isDarkTheme
                                ? 'bg-blue-600 text-white hover:bg-blue-700'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                    >
                        Edit
                    </button>
                    <button
                        onClick={() => onDelete(product.id)}
                        className={`flex-1 px-3 py-1.5 text-xs rounded-md transition-colors ${
                            isDarkTheme
                                ? 'bg-red-600 text-white hover:bg-red-700'
                                : 'bg-red-600 text-white hover:bg-red-700'
                        }`}
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
};

interface ProductGalleryProps {
    products: ProductOption[];
    onEdit: (product: ProductOption) => void;
    onDelete: (id: string) => void;
    isDarkTheme?: boolean;
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({ 
    products, 
    onEdit, 
    onDelete, 
    isDarkTheme = true 
}) => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {products.map(product => (
                <ProductCard
                    key={product.id}
                    product={product}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    isDarkTheme={isDarkTheme}
                />
            ))}
            {products.length === 0 && (
                <div className={`col-span-full text-center py-12 ${
                    isDarkTheme ? 'text-slate-400' : 'text-gray-500'
                }`}>
                    <div className="text-4xl mb-2">📦</div>
                    <p>No products found in this category</p>
                </div>
            )}
        </div>
    );
};
