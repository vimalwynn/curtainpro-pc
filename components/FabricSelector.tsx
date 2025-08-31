import React, { useState, useRef, useEffect } from 'react';
import type { ProductOption } from '../types';

interface FabricSelectorProps {
    value: string;
    options: ProductOption[];
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    isDarkTheme?: boolean;
    showDetails?: boolean;
    mostUsedIds?: string[];
    sortedOptions?: ProductOption[];
    preferredCategory?: string; // New prop to indicate preferred category
}

export const FabricSelector: React.FC<FabricSelectorProps> = ({
    value,
    options,
    onChange,
    placeholder = "Search fabrics...",
    className = "",
    isDarkTheme = true,
    showDetails = true,
    mostUsedIds = [],
    sortedOptions,
    preferredCategory
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const inputRef = useRef<HTMLInputElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find(opt => opt.id === value);
    const displayValue = selectedOption ? selectedOption.name : '';

    const filteredOptions = searchTerm 
        ? options.filter(option =>
            option.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            option.category.toLowerCase().includes(searchTerm.toLowerCase())
          )
        : sortedOptions || options;

    // Sort options to prioritize preferred category
    const prioritizedOptions = preferredCategory 
        ? [...filteredOptions].sort((a, b) => {
            // Put preferred category first
            if (a.category === preferredCategory && b.category !== preferredCategory) return -1;
            if (b.category === preferredCategory && a.category !== preferredCategory) return 1;
            
            // Within same category, prioritize most used
            if (a.category === b.category) {
                const aIsMostUsed = mostUsedIds.includes(a.id);
                const bIsMostUsed = mostUsedIds.includes(b.id);
                if (aIsMostUsed && !bIsMostUsed) return -1;
                if (bIsMostUsed && !aIsMostUsed) return 1;
            }
            
            return 0;
          })
        : filteredOptions;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setSearchTerm('');
                setHighlightedIndex(-1);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleInputFocus = () => {
        setIsOpen(true);
        setSearchTerm('');
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
        setIsOpen(true);
        setHighlightedIndex(-1);
    };

    const handleOptionSelect = (option: ProductOption) => {
        onChange(option.id);
        setIsOpen(false);
        setSearchTerm('');
        setHighlightedIndex(-1);
        inputRef.current?.blur();
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!isOpen) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setHighlightedIndex(prev => 
                    prev < prioritizedOptions.length - 1 ? prev + 1 : 0
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setHighlightedIndex(prev => 
                    prev > 0 ? prev - 1 : prioritizedOptions.length - 1
                );
                break;
            case 'Enter':
                e.preventDefault();
                if (highlightedIndex >= 0 && prioritizedOptions[highlightedIndex]) {
                    handleOptionSelect(prioritizedOptions[highlightedIndex]);
                }
                break;
            case 'Escape':
                setIsOpen(false);
                setSearchTerm('');
                setHighlightedIndex(-1);
                inputRef.current?.blur();
                break;
        }
    };

    const formatPrice = (price: number) => {
        return `${price.toFixed(2)} BHD`;
    };

    const getCategoryColor = (category: string) => {
        const colors = {
            'Fabric': isDarkTheme ? 'text-blue-400' : 'text-blue-600',
            'Sheer': isDarkTheme ? 'text-green-400' : 'text-green-600',
            'Blackout': isDarkTheme ? 'text-purple-400' : 'text-purple-600',
            'Blinds': isDarkTheme ? 'text-orange-400' : 'text-orange-600',
            'Motor': isDarkTheme ? 'text-red-400' : 'text-red-600',
            'Accessory': isDarkTheme ? 'text-gray-400' : 'text-gray-600',
        };
        return colors[category as keyof typeof colors] || (isDarkTheme ? 'text-gray-400' : 'text-gray-600');
    };

    return (
        <div className="relative w-full" ref={dropdownRef} style={{ position: 'relative' }}>
            <input
                ref={inputRef}
                type="text"
                value={isOpen ? searchTerm : displayValue}
                onChange={handleInputChange}
                onFocus={handleInputFocus}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                    isDarkTheme 
                        ? 'bg-slate-700/50 border-slate-600 text-white placeholder-slate-400' 
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                } ${className}`}
                autoComplete="off"
            />

            {isOpen && (
                <div className={`absolute z-[9999] mt-1 max-h-60 overflow-auto rounded-md border shadow-xl ${
                    isDarkTheme 
                        ? 'bg-slate-800 border-slate-600' 
                        : 'bg-white border-gray-300'
                }`}
                style={{ 
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    width: '200%', // Double the width
                    minWidth: '400px', // Minimum width for better readability
                    zIndex: 9999
                }}
                >
                    {prioritizedOptions.length > 0 ? (
                        prioritizedOptions.map((option, index) => (
                            <div
                                key={option.id}
                                onClick={() => handleOptionSelect(option)}
                                className={`px-4 py-3 cursor-pointer transition-colors border-b last:border-b-0 ${
                                    isDarkTheme ? 'border-slate-600' : 'border-gray-100'
                                } ${
                                    index === highlightedIndex
                                        ? isDarkTheme ? 'bg-slate-700' : 'bg-blue-50'
                                        : isDarkTheme ? 'hover:bg-slate-700' : 'hover:bg-gray-50'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <div className={`font-medium text-sm ${isDarkTheme ? 'text-white' : 'text-gray-900'}`}>
                                                {option.name}
                                            </div>
                                            {mostUsedIds.includes(option.id) && (
                                                <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                                                    isDarkTheme 
                                                        ? 'bg-yellow-900/50 text-yellow-300 border border-yellow-600' 
                                                        : 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                                                }`}>
                                                    ★ POPULAR
                                                </span>
                                            )}
                                        </div>
                                        {showDetails && (
                                            <div className="flex items-center gap-3 mt-1 flex-wrap">
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getCategoryColor(option.category)} ${
                                                    isDarkTheme ? 'bg-slate-700' : 'bg-gray-100'
                                                }`}>
                                                    {option.category}
                                                </span>
                                                {option.fabricWidth && (
                                                    <span className={`text-xs font-medium ${isDarkTheme ? 'text-slate-300' : 'text-gray-600'}`}>
                                                        Width: {option.fabricWidth}m
                                                    </span>
                                                )}
                                                <span className={`text-xs ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                                                    ID: {option.id}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    {showDetails && option.id !== 'none' && (
                                        <div className={`text-sm font-semibold whitespace-nowrap ${isDarkTheme ? 'text-green-300' : 'text-green-600'}`}>
                                            {formatPrice(option.price)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className={`px-4 py-6 text-center ${isDarkTheme ? 'text-slate-400' : 'text-gray-500'}`}>
                            No fabrics found matching "{searchTerm}"
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
