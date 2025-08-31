
import React, { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import type { QuotationItem, TemplateOption, ProductOption, SelectOption } from '../types';
import { FabricSelector } from './FabricSelector';
import { BulkFabricActions } from './BulkFabricActions';
import { useFabricUsageStats } from '../hooks/useFabricUsageStats';

interface QuotationTableProps {
    items: QuotationItem[];
    onItemChange: (id: string, field: keyof Omit<QuotationItem, 'id'>, value: string | number) => void;
    onRemoveItem: (id: string) => void;
    onCopyItem: (id: string) => void;
    onReorderItems: (dragIndex: number, hoverIndex: number) => void;
    calculateAmount: (item: QuotationItem) => number;
    templateOptions: TemplateOption[];
    productOptions: ProductOption[];
    setActivePage: (page: string) => void;
    roomOptions: SelectOption[];
    onAddRoomOption: (newRoomName: string) => void;
    columnWidths: number[];
    onColumnWidthsChange: (newWidths: number[]) => void;
    isDarkTheme?: boolean;
}

const TrashIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
    </svg>
);

const CopyIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const LinkIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.596a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
);

const DragHandleIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" />
    </svg>
);


// Text casing utility functions
const toProperCase = (str: string): string => {
    return str.split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
};

const SelectInput: React.FC<{
    value: string;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    options: {id: string, name: string}[];
    className: string;
}> = ({ value, onChange, options, className }) => (
    <select value={value} onChange={onChange} className={className}>
        {options.map(opt => <option key={opt.id} value={opt.id}>{opt.name}</option>)}
    </select>
);

const Resizer: React.FC<{ onMouseDown: (e: React.MouseEvent) => void }> = ({ onMouseDown }) => (
    <div
        className="resizer"
        onMouseDown={onMouseDown}
    />
);

const EditableDatalistInput: React.FC<{
    value: string;
    onChange: (newValue: string) => void;
    onAddOption: (newOption: string) => void;
    options: { id: string; name: string }[];
    listId: string;
    className: string;
}> = ({ value, onChange, onAddOption, options, listId, className }) => {
    const [inputValue, setInputValue] = useState(value);

    useEffect(() => {
        setInputValue(value);
    }, [value]);

    const handleBlur = () => {
        const formattedValue = toProperCase(inputValue); // Apply proper case
        if (options.some(opt => opt.name === formattedValue)) {
            onChange(formattedValue);
        } else if (formattedValue.trim()) {
            onAddOption(formattedValue);
            onChange(formattedValue);
        } else if (formattedValue) {
            onChange(''); // Clear the value if input is cleared
        }
    };    return (
        <>
            <input
                list={listId}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onBlur={handleBlur}
                className={className}
                placeholder="Type or select a room"
            />
            <datalist id={listId}>
                {options.map(opt => <option key={opt.id} value={opt.name} />)}
            </datalist>
        </>
    );
};


export const QuotationTable: React.FC<QuotationTableProps> = ({
    items, onItemChange, onRemoveItem, onCopyItem, onReorderItems,
    calculateAmount, templateOptions, productOptions, setActivePage,
    roomOptions, onAddRoomOption, columnWidths, onColumnWidthsChange,
    isDarkTheme = true
}) => {
    
    // Selected items for bulk operations
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    
    // Usage stats and fabric management
    const {
        getMostUsedFabrics,
        getMostUsedSheers,
        getSortedFabricOptions,
        getSortedSheerOptions,
        addFabricUsage,
        addSheerUsage,
        clearStats
    } = useFabricUsageStats(
        productOptions.filter(p => ['Fabric', 'Blinds', 'Sheer'].includes(p.category)),
        productOptions.filter(p => ['Sheer', 'Fabric'].includes(p.category))
    );
    
    // Define dynamic styles based on theme
    const sharedThClass = `px-4 py-3 text-left text-xs font-medium uppercase tracking-wider select-none ${
        isDarkTheme ? 'text-slate-300' : 'text-gray-700'
    }`;
    const tableClass = `min-w-full ${
        isDarkTheme ? 'divide-y divide-slate-700' : 'divide-y divide-gray-200'
    }`;
    const theadClass = isDarkTheme ? 'bg-slate-800/50' : 'bg-gray-50';
    const borderClass = isDarkTheme ? 'border-slate-700' : 'border-gray-200';
    
    const sharedInputClass = `w-full border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${isDarkTheme
        ? 'bg-slate-700/50 border-slate-600 text-white'
        : 'bg-white border-gray-300 text-gray-900'
    }`;
    const sharedSelectClass = `${sharedInputClass} appearance-none`;
    const sharedNumericInputClass = `${sharedInputClass} text-right`;
    
    // Local state for rendering performance during resize, synced with props
    const [currentWidths, setCurrentWidths] = useState(columnWidths);
    const widthsRef = useRef(columnWidths);

    useEffect(() => {
        setCurrentWidths(columnWidths);
        widthsRef.current = columnWidths;
    }, [columnWidths]);
    
    const resizingRef = useRef<{ index: number; startX: number; startWidth: number; } | null>(null);
    const dragItem = useRef<number | null>(null);
    const dragOverItem = useRef<number | null>(null);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!resizingRef.current) return;
        const { index, startX, startWidth } = resizingRef.current;
        const dx = e.clientX - startX;
        const newWidth = startWidth + dx;
        
        if (newWidth >= 40) { // min width
            setCurrentWidths(prev => {
                const newWidths = [...prev];
                newWidths[index] = newWidth;
                widthsRef.current = newWidths; // Also update ref for use in mouseUp
                return newWidths;
            });
        }
    }, []);

    const handleMouseUp = useCallback(() => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        if (resizingRef.current) {
            onColumnWidthsChange(widthsRef.current);
        }
        resizingRef.current = null;
        document.body.classList.remove('resizing');
    }, [handleMouseMove, onColumnWidthsChange]);

    const handleMouseDown = useCallback((index: number) => (e: React.MouseEvent) => {
        e.preventDefault();
        resizingRef.current = {
            index,
            startX: e.clientX,
            startWidth: currentWidths[index],
        };
        document.body.classList.add('resizing');
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    }, [currentWidths, handleMouseMove, handleMouseUp]);

    useEffect(() => {
        // Cleanup function
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [handleMouseMove, handleMouseUp]);

    const handleDragStart = (e: React.DragEvent, index: number) => {
        dragItem.current = index;
        e.currentTarget.classList.add('dragging-row');
        document.body.classList.add('grabbing');
    };

    const handleDragEnter = (e: React.DragEvent, index: number) => {
        if (dragItem.current !== index) {
            dragOverItem.current = index;
            onReorderItems(dragItem.current!, dragOverItem.current!);
            dragItem.current = index;
        }
    };

    const handleDragEnd = (e: React.DragEvent) => {
        dragItem.current = null;
        dragOverItem.current = null;
        e.currentTarget.classList.remove('dragging-row');
        document.body.classList.remove('grabbing');
    };

    const handleNumericChange = <T extends keyof Omit<QuotationItem, 'id'>>(id: string, field: T, value: string) => {
        onItemChange(id, field, Number(value) || 0);
    };

    const noneOption = useMemo(() => productOptions.find(p => p.id === 'none'), [productOptions]);

    const filteredOptions = useMemo(() => {
        const createOptions = (categories: string[]) => {
            const options = productOptions.filter(p => categories.includes(p.category));
            // Ensure 'None' option is always at the top if it exists
            const filtered = options.filter(o => o.id !== 'none');
            return noneOption ? [noneOption, ...filtered] : options;
        }
        
        const fabricOptions = createOptions(['Fabric', 'Blinds', 'Sheer']);
        const sheerOptions = createOptions(['Sheer', 'Fabric']);
        
        return {
            fabric: fabricOptions,
            sheer: sheerOptions,
            fabricSorted: getSortedFabricOptions(fabricOptions),
            sheerSorted: getSortedSheerOptions(sheerOptions),
            fabricMostUsed: getMostUsedFabrics(fabricOptions).map(f => f.id),
            sheerMostUsed: getMostUsedSheers(sheerOptions).map(s => s.id),
            lining: createOptions(['Blackout']),
            motor: createOptions(['Motor']),
            accessory: createOptions(['Accessory']),
        }
    }, [productOptions, noneOption, getSortedFabricOptions, getSortedSheerOptions, getMostUsedFabrics, getMostUsedSheers]);

    // Handlers for fabric selection and bulk operations
    const handleFabricChange = useCallback((itemId: string, fabricId: string) => {
        onItemChange(itemId, 'fabricId', fabricId);
        addFabricUsage(fabricId);
    }, [onItemChange, addFabricUsage]);

    const handleSheerChange = useCallback((itemId: string, sheerId: string) => {
        onItemChange(itemId, 'sheerId', sheerId);
        addSheerUsage(sheerId);
    }, [onItemChange, addSheerUsage]);

    const handleBulkApply = useCallback((field: 'fabricId' | 'sheerId', value: string) => {
        selectedItems.forEach(itemId => {
            onItemChange(itemId, field, value);
            if (field === 'fabricId') {
                addFabricUsage(value);
            } else {
                addSheerUsage(value);
            }
        });
        setSelectedItems([]);
    }, [selectedItems, onItemChange, addFabricUsage, addSheerUsage]);

    const handleItemSelection = useCallback((itemId: string, isSelected: boolean) => {
        setSelectedItems(prev => 
            isSelected 
                ? [...prev, itemId]
                : prev.filter(id => id !== itemId)
        );
    }, []);

    const selectedItemNumbers = selectedItems.map(id => {
        const index = items.findIndex(item => item.id === id);
        return index >= 0 ? index : -1;
    }).filter(index => index >= 0);

    return (
        <div className="space-y-4">
            {/* Bulk Actions */}
            <BulkFabricActions
                selectedItems={selectedItemNumbers}
                fabricOptions={filteredOptions.fabric}
                sheerOptions={filteredOptions.sheer}
                onApplyToSelected={handleBulkApply}
                isDarkTheme={isDarkTheme}
            />

            {/* Quotation Table */}
            <div className="w-full">
                <table className={`${tableClass}`} style={{ tableLayout: 'fixed' }}>
                <thead className={theadClass}>
                    <tr>
                        <th scope="col" className={`${sharedThClass} text-center`} style={{ width: `${currentWidths[0]}px` }}>SL.<Resizer onMouseDown={handleMouseDown(0)} /></th>
                        <th scope="col" className={`${sharedThClass}`} style={{ width: `${currentWidths[1]}px` }}>Room<Resizer onMouseDown={handleMouseDown(1)} /></th>
                        <th scope="col" className={`${sharedThClass}`} style={{ width: `${currentWidths[2]}px` }}>Width (cm)<Resizer onMouseDown={handleMouseDown(2)} /></th>
                        <th scope="col" className={`${sharedThClass}`} style={{ width: `${currentWidths[3]}px` }}>Height (cm)<Resizer onMouseDown={handleMouseDown(3)} /></th>
                        
                        <th scope="col" className={`${sharedThClass} border-l ${borderClass}`} style={{ width: `${currentWidths[4]}px` }}>
                             <div className="flex items-center gap-2">
                                <span>Template</span>
                                <button onClick={() => setActivePage('templates')} className={`focus:outline-none focus:ring-2 focus:ring-blue-500/50 rounded-full p-0.5 ${isDarkTheme ? 'text-slate-400 hover:text-blue-400' : 'text-gray-500 hover:text-blue-500'}`} aria-label="Go to templates page">
                                    <LinkIcon className="w-4 h-4" />
                                </button>
                            </div>
                            <Resizer onMouseDown={handleMouseDown(4)} />
                        </th>
                        <th scope="col" className={`${sharedThClass}`} style={{ width: `${currentWidths[5]}px` }}>Fullness (F)<Resizer onMouseDown={handleMouseDown(5)} /></th>
                        <th scope="col" className={`${sharedThClass}`} style={{ width: `${currentWidths[6]}px` }}>Fullness (B)<Resizer onMouseDown={handleMouseDown(6)} /></th>
                         <th scope="col" className={`${sharedThClass} border-l ${borderClass}`} style={{ width: `${currentWidths[7]}px` }}>
                             <div className="flex items-center gap-2">
                                <span>Fabric / Blind</span>
                                <button onClick={() => setActivePage('products')} className={`focus:outline-none focus:ring-2 focus:ring-blue-500/50 rounded-full p-0.5 ${isDarkTheme ? 'text-slate-400 hover:text-blue-400' : 'text-gray-500 hover:text-blue-500'}`} aria-label="Go to products page">
                                    <LinkIcon className="w-4 h-4" />
                                </button>
                            </div>
                            <Resizer onMouseDown={handleMouseDown(7)} />
                        </th>
                        <th scope="col" className={`${sharedThClass}`} style={{ width: `${currentWidths[8]}px` }}>Sheer<Resizer onMouseDown={handleMouseDown(8)} /></th>
                        <th scope="col" className={`${sharedThClass}`} style={{ width: `${currentWidths[9]}px` }}>Lining (Blackout)<Resizer onMouseDown={handleMouseDown(9)} /></th>

                        <th scope="col" className={`${sharedThClass} border-l ${borderClass}`} style={{ width: `${currentWidths[10]}px` }}>Front Motor<Resizer onMouseDown={handleMouseDown(10)} /></th>
                        <th scope="col" className={`${sharedThClass}`} style={{ width: `${currentWidths[11]}px` }}>Back Motor<Resizer onMouseDown={handleMouseDown(11)} /></th>

                        <th scope="col" className={`${sharedThClass} border-l ${borderClass}`} style={{ width: `${currentWidths[12]}px` }}>Qty<Resizer onMouseDown={handleMouseDown(12)} /></th>
                        <th scope="col" className={`${sharedThClass} text-right`} style={{ width: `${currentWidths[13]}px` }}>Amount<Resizer onMouseDown={handleMouseDown(13)} /></th>
                        <th scope="col" className="relative px-4 py-3" style={{ width: `${currentWidths[14]}px` }}><span className="sr-only">Actions</span><Resizer onMouseDown={handleMouseDown(14)} /></th>
                    </tr>
                </thead>
                <tbody className={`${isDarkTheme ? 'bg-slate-800 divide-y divide-slate-700' : 'bg-white divide-y divide-gray-200'}`}>
                    {items.map((item, index) => (
                        <tr 
                            key={item.id} 
                            className={`transition-colors ${isDarkTheme ? 'hover:bg-slate-700/40' : 'hover:bg-gray-50'}`}
                        >
                            <td className={`px-4 py-2 text-center text-sm ${isDarkTheme ? 'text-slate-400' : 'text-gray-600'}`} style={{ width: `${currentWidths[0]}px` }}>
                                <div className="flex items-center justify-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={selectedItems.includes(item.id)}
                                        onChange={(e) => handleItemSelection(item.id, e.target.checked)}
                                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                    />
                                    <span 
                                        className="drag-handle cursor-grab active:cursor-grabbing" 
                                        title="Drag to reorder"
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, index)}
                                        onDragEnter={(e) => handleDragEnter(e, index)}
                                        onDragEnd={handleDragEnd}
                                        onDragOver={(e) => e.preventDefault()}
                                    >
                                        <DragHandleIcon className="w-4 h-4" />
                                    </span>
                                    <span>{index + 1}</span>
                                </div>
                            </td>
                            <td className="px-4 py-2" style={{ width: `${currentWidths[1]}px` }}>
                                <EditableDatalistInput
                                    value={item.room}
                                    onChange={(newValue) => onItemChange(item.id, 'room', newValue)}
                                    onAddOption={onAddRoomOption}
                                    options={roomOptions}
                                    listId={`room-options-${item.id}`}
                                    className={sharedInputClass}
                                />
                            </td>
                            <td className="px-4 py-2" style={{ width: `${currentWidths[2]}px` }}><input type="number" value={item.width} onChange={(e) => handleNumericChange(item.id, 'width', e.target.value)} className={sharedNumericInputClass} min="0" /></td>
                            <td className="px-4 py-2" style={{ width: `${currentWidths[3]}px` }}><input type="number" value={item.height} onChange={(e) => handleNumericChange(item.id, 'height', e.target.value)} className={sharedNumericInputClass} min="0" /></td>
                            
                            {/* Unified Layer */}
                            <td className={`px-4 py-2 border-l ${borderClass}`} style={{ width: `${currentWidths[4]}px` }}><SelectInput value={item.templateId} onChange={(e) => onItemChange(item.id, 'templateId', e.target.value)} options={templateOptions} className={sharedSelectClass} /></td>
                            <td className="px-4 py-2" style={{ width: `${currentWidths[5]}px` }}><input type="number" value={item.fullnessFront} onChange={(e) => handleNumericChange(item.id, 'fullnessFront', e.target.value)} className={sharedNumericInputClass} min="0" step="0.1" /></td>
                            <td className="px-4 py-2" style={{ width: `${currentWidths[6]}px` }}><input type="number" value={item.fullnessBack} onChange={(e) => handleNumericChange(item.id, 'fullnessBack', e.target.value)} className={sharedNumericInputClass} min="0" step="0.1" /></td>

                            <td className={`px-4 py-2 border-l ${borderClass}`} style={{ width: `${currentWidths[7]}px` }}>
                                <FabricSelector
                                    value={item.fabricId}
                                    options={filteredOptions.fabric}
                                    sortedOptions={filteredOptions.fabricSorted}
                                    mostUsedIds={filteredOptions.fabricMostUsed}
                                    onChange={(fabricId) => handleFabricChange(item.id, fabricId)}
                                    placeholder="Search fabrics..."
                                    isDarkTheme={isDarkTheme}
                                    showDetails={true}
                                    preferredCategory="Fabric"
                                />
                            </td>
                            <td className="px-4 py-2" style={{ width: `${currentWidths[8]}px` }}>
                                <FabricSelector
                                    value={item.sheerId}
                                    options={filteredOptions.sheer}
                                    sortedOptions={filteredOptions.sheerSorted}
                                    mostUsedIds={filteredOptions.sheerMostUsed}
                                    onChange={(sheerId) => handleSheerChange(item.id, sheerId)}
                                    placeholder="Search sheers..."
                                    isDarkTheme={isDarkTheme}
                                    showDetails={true}
                                    preferredCategory="Sheer"
                                />
                            </td>
                            <td className="px-4 py-2" style={{ width: `${currentWidths[9]}px` }}><SelectInput value={item.liningId} onChange={(e) => onItemChange(item.id, 'liningId', e.target.value)} options={filteredOptions.lining} className={sharedSelectClass} /></td>
                            
                            {/* Motors & Accessories */}
                            <td className={`px-4 py-2 border-l ${borderClass}`} style={{ width: `${currentWidths[10]}px` }}><SelectInput value={item.frontMotorId} onChange={(e) => onItemChange(item.id, 'frontMotorId', e.target.value)} options={filteredOptions.motor} className={sharedSelectClass} /></td>
                            <td className="px-4 py-2" style={{ width: `${currentWidths[11]}px` }}><SelectInput value={item.backMotorId} onChange={(e) => onItemChange(item.id, 'backMotorId', e.target.value)} options={filteredOptions.motor} className={sharedSelectClass} /></td>

                            {/* Totals */}
                            <td className={`px-4 py-2 border-l ${borderClass}`} style={{ width: `${currentWidths[12]}px` }}><input type="number" value={item.quantity} onChange={(e) => handleNumericChange(item.id, 'quantity', e.target.value)} className={sharedNumericInputClass} min="1" step="1" /></td>
                            <td className={`px-4 py-2 text-right text-sm font-semibold ${isDarkTheme ? 'text-green-300' : 'text-green-600'}`} style={{ width: `${currentWidths[13]}px` }}>
                                {calculateAmount(item).toLocaleString('en-US', { style: 'currency', currency: 'BHD' })}
                            </td>
                            <td className="px-4 py-2 text-center" style={{ width: `${currentWidths[14]}px` }}>
                                <div className="flex items-center justify-center gap-1">
                                    <button onClick={() => onCopyItem(item.id)} className={`transition-colors p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${isDarkTheme ? 'text-slate-500 hover:text-blue-400' : 'text-gray-500 hover:text-blue-500'}`} title="Copy Item">
                                        <CopyIcon className="w-5 h-5" />
                                    </button>
                                    <button onClick={() => onRemoveItem(item.id)} className={`transition-colors p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500/50 ${isDarkTheme ? 'text-slate-500 hover:text-red-500' : 'text-gray-500 hover:text-red-500'}`} title="Remove Item">
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            </div>
        </div>
    );
};