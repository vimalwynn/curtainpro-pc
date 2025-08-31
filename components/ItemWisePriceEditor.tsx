import React, { useState, useEffect } from 'react';
import type { QuotationItem, ProductOption, TemplateOption } from '../types';

// Icon components
const ChevronDownIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
  </svg>
);

const ChevronUpIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
  </svg>
);

const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

interface ItemPrice {
  fabricPrice?: number;
  sheerPrice?: number;
  liningPrice?: number;
  motorPrice?: number;
  accessoryPrices?: { [accessoryName: string]: number };
  trackPrice?: number;
  hookPrice?: number;
  installationPrice?: number;
}

interface ItemWisePriceEditorProps {
  isOpen: boolean;
  onClose: () => void;
  quotationItems: QuotationItem[];
  customPrices: { [itemId: string]: ItemPrice };
  onPricesUpdate: (prices: { [itemId: string]: ItemPrice }) => void;
  productOptions: ProductOption[];
  templateOptions: TemplateOption[];
  calculateActualAmount: (item: QuotationItem) => number;
}

interface EditableItemData {
  fabric?: { name: string; defaultPrice: number };
  sheer?: { name: string; defaultPrice: number };
  lining?: { name: string; defaultPrice: number };
  motor?: { name: string; defaultPrice: number };
  accessories?: { name: string; defaultPrice: number }[];
  track?: { name: string; defaultPrice: number };
  hook?: { name: string; defaultPrice: number };
  installation?: { name: string; defaultPrice: number };
}

const ItemWisePriceEditor: React.FC<ItemWisePriceEditorProps> = ({
  isOpen,
  onClose,
  quotationItems,
  customPrices,
  onPricesUpdate,
  productOptions,
  templateOptions,
  calculateActualAmount,
}) => {
  const [localPrices, setLocalPrices] = useState<{ [itemId: string]: ItemPrice }>(customPrices);
  const [expandedItems, setExpandedItems] = useState<{ [itemId: string]: boolean }>({});
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setLocalPrices(customPrices);
  }, [customPrices]);

  if (!isOpen) return null;

  const getItemDescription = (item: any) => {
    const template = templateOptions.find(t => t.id === item.templateId);
    return template ? template.name : `Item`;
  };

  const filteredItems = quotationItems.filter(item =>
    getItemDescription(item).toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.room?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getEditableData = (item: any): EditableItemData => {
    const data: EditableItemData = {};

    // Find fabric product
    if (item.fabricId) {
      const fabric = productOptions.find(p => p.id === item.fabricId);
      if (fabric) {
        data.fabric = {
          name: fabric.name,
          defaultPrice: fabric.discountPrice ?? fabric.price
        };
      }
    }

    // Find sheer product
    if (item.sheerId) {
      const sheer = productOptions.find(p => p.id === item.sheerId);
      if (sheer) {
        data.sheer = {
          name: sheer.name,
          defaultPrice: sheer.discountPrice ?? sheer.price
        };
      }
    }

    // Find lining product
    if (item.liningId) {
      const lining = productOptions.find(p => p.id === item.liningId);
      if (lining) {
        data.lining = {
          name: lining.name,
          defaultPrice: lining.discountPrice ?? lining.price
        };
      }
    }

    // Find front motor
    if (item.frontMotorId) {
      const frontMotor = productOptions.find(p => p.id === item.frontMotorId);
      if (frontMotor) {
        data.motor = {
          name: frontMotor.name,
          defaultPrice: frontMotor.discountPrice ?? frontMotor.price
        };
      }
    }

    // Find back motor (if different from front motor)
    if (item.backMotorId && item.backMotorId !== item.frontMotorId) {
      const backMotor = productOptions.find(p => p.id === item.backMotorId);
      if (backMotor) {
        // If we already have a front motor, combine them or create accessories list
        if (data.motor) {
          data.accessories = data.accessories || [];
          data.accessories.push({
            name: `Back Motor: ${backMotor.name}`,
            defaultPrice: backMotor.discountPrice ?? backMotor.price
          });
        } else {
          data.motor = {
            name: backMotor.name,
            defaultPrice: backMotor.discountPrice ?? backMotor.price
          };
        }
      }
    }

    // For now, we'll use simplified cost calculations since the full template-based calculation
    // would require implementing the entire calculation logic from App.tsx
    // This is a basic implementation for the price editor
    
    return data;
  };

  const updateItemPrice = (itemId: string, component: keyof ItemPrice, value: number) => {
    setLocalPrices(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        [component]: value
      }
    }));
  };

  const updateAccessoryPrice = (itemId: string, accessoryName: string, value: number) => {
    setLocalPrices(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        accessoryPrices: {
          ...prev[itemId]?.accessoryPrices,
          [accessoryName]: value
        }
      }
    }));
  };

  const toggleItemExpansion = (itemId: string) => {
    setExpandedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  const handleSave = () => {
    onPricesUpdate(localPrices);
    onClose();
  };

  const handleReset = () => {
    setLocalPrices({});
  };

  const resetItemPrices = (itemId: string) => {
    setLocalPrices(prev => {
      const newPrices = { ...prev };
      delete newPrices[itemId];
      return newPrices;
    });
  };

  const calculateItemTotal = (item: any, itemId: string) => {
    const customPrice = localPrices[itemId];
    
    if (!customPrice || Object.keys(customPrice).length === 0) {
      // No custom pricing, use the original calculation
      return calculateActualAmount(item);
    }
    
    // For now, return the original amount since implementing full custom calculation
    // would require duplicating complex logic from App.tsx
    // The custom pricing will be applied when the quotation is saved/used
    return calculateActualAmount(item);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Item-wise Price Editor</h2>
            <p className="text-gray-600 mt-1">Customize prices for individual components</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Search and Controls */}
        <div className="p-6 border-b bg-gray-50">
          <div className="flex gap-4 items-center">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search items by description or room..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Reset All
            </button>
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredItems.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {searchTerm ? 'No items match your search' : 'No items to edit'}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map((item, index) => {
                const itemId = `item-${index}`;
                const isExpanded = expandedItems[itemId];
                const editableData = getEditableData(item);
                const customPrice = localPrices[itemId];
                const itemTotal = calculateItemTotal(item, itemId);

                return (
                  <div key={itemId} className="border border-gray-200 rounded-lg">
                    {/* Item Header */}
                    <div
                      className="p-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors flex items-center justify-between"
                      onClick={() => toggleItemExpansion(itemId)}
                    >
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">
                          {getItemDescription(item)} (Item {index + 1})
                        </h3>
                        <p className="text-sm text-gray-600">
                          Room: {item.room} • Size: {item.width}" × {item.height}"
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-sm text-gray-600">Total</div>
                          <div className="font-semibold text-lg">
                            {itemTotal.toFixed(3)} BHD
                          </div>
                        </div>
                        {isExpanded ? (
                          <ChevronUpIcon className="w-5 h-5" />
                        ) : (
                          <ChevronDownIcon className="w-5 h-5" />
                        )}
                      </div>
                    </div>

                    {/* Item Details */}
                    {isExpanded && (
                      <div className="p-4 border-t border-gray-200">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {/* Fabric Price */}
                          {editableData.fabric && (
                            <div className="space-y-2">
                              <label className="block text-sm font-medium text-gray-700">
                                {editableData.fabric.name} (per meter)
                              </label>
                              <div className="flex gap-2">
                                <input
                                  type="number"
                                  step="0.001"
                                  placeholder={editableData.fabric.defaultPrice.toFixed(3)}
                                  value={customPrice?.fabricPrice?.toFixed(3) || ''}
                                  onChange={(e) => updateItemPrice(itemId, 'fabricPrice', parseFloat(e.target.value) || 0)}
                                  className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <span className="px-3 py-2 bg-gray-100 border border-gray-300 rounded text-sm text-gray-600">
                                  BHD
                                </span>
                              </div>
                              <div className="text-xs text-gray-500">
                                Default: {editableData.fabric.defaultPrice.toFixed(3)} BHD
                              </div>
                            </div>
                          )}

                          {/* Sheer Price */}
                          {editableData.sheer && (
                            <div className="space-y-2">
                              <label className="block text-sm font-medium text-gray-700">
                                {editableData.sheer.name} (per meter)
                              </label>
                              <div className="flex gap-2">
                                <input
                                  type="number"
                                  step="0.001"
                                  placeholder={editableData.sheer.defaultPrice.toFixed(3)}
                                  value={customPrice?.sheerPrice?.toFixed(3) || ''}
                                  onChange={(e) => updateItemPrice(itemId, 'sheerPrice', parseFloat(e.target.value) || 0)}
                                  className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <span className="px-3 py-2 bg-gray-100 border border-gray-300 rounded text-sm text-gray-600">
                                  BHD
                                </span>
                              </div>
                              <div className="text-xs text-gray-500">
                                Default: {editableData.sheer.defaultPrice.toFixed(3)} BHD
                              </div>
                            </div>
                          )}

                          {/* Lining Price */}
                          {editableData.lining && (
                            <div className="space-y-2">
                              <label className="block text-sm font-medium text-gray-700">
                                {editableData.lining.name} (per meter)
                              </label>
                              <div className="flex gap-2">
                                <input
                                  type="number"
                                  step="0.001"
                                  placeholder={editableData.lining.defaultPrice.toFixed(3)}
                                  value={customPrice?.liningPrice?.toFixed(3) || ''}
                                  onChange={(e) => updateItemPrice(itemId, 'liningPrice', parseFloat(e.target.value) || 0)}
                                  className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <span className="px-3 py-2 bg-gray-100 border border-gray-300 rounded text-sm text-gray-600">
                                  BHD
                                </span>
                              </div>
                              <div className="text-xs text-gray-500">
                                Default: {editableData.lining.defaultPrice.toFixed(3)} BHD
                              </div>
                            </div>
                          )}

                          {/* Motor Price */}
                          {editableData.motor && (
                            <div className="space-y-2">
                              <label className="block text-sm font-medium text-gray-700">
                                {editableData.motor.name}
                              </label>
                              <div className="flex gap-2">
                                <input
                                  type="number"
                                  step="0.001"
                                  placeholder={editableData.motor.defaultPrice.toFixed(3)}
                                  value={customPrice?.motorPrice?.toFixed(3) || ''}
                                  onChange={(e) => updateItemPrice(itemId, 'motorPrice', parseFloat(e.target.value) || 0)}
                                  className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <span className="px-3 py-2 bg-gray-100 border border-gray-300 rounded text-sm text-gray-600">
                                  BHD
                                </span>
                              </div>
                              <div className="text-xs text-gray-500">
                                Default: {editableData.motor.defaultPrice.toFixed(3)} BHD
                              </div>
                            </div>
                          )}

                          {/* Track Price */}
                          {editableData.track && (
                            <div className="space-y-2">
                              <label className="block text-sm font-medium text-gray-700">
                                {editableData.track.name}
                              </label>
                              <div className="flex gap-2">
                                <input
                                  type="number"
                                  step="0.001"
                                  placeholder={editableData.track.defaultPrice.toFixed(3)}
                                  value={customPrice?.trackPrice?.toFixed(3) || ''}
                                  onChange={(e) => updateItemPrice(itemId, 'trackPrice', parseFloat(e.target.value) || 0)}
                                  className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <span className="px-3 py-2 bg-gray-100 border border-gray-300 rounded text-sm text-gray-600">
                                  BHD
                                </span>
                              </div>
                              <div className="text-xs text-gray-500">
                                Default: {editableData.track.defaultPrice.toFixed(3)} BHD
                              </div>
                            </div>
                          )}

                          {/* Hook Price */}
                          {editableData.hook && (
                            <div className="space-y-2">
                              <label className="block text-sm font-medium text-gray-700">
                                {editableData.hook.name}
                              </label>
                              <div className="flex gap-2">
                                <input
                                  type="number"
                                  step="0.001"
                                  placeholder={editableData.hook.defaultPrice.toFixed(3)}
                                  value={customPrice?.hookPrice?.toFixed(3) || ''}
                                  onChange={(e) => updateItemPrice(itemId, 'hookPrice', parseFloat(e.target.value) || 0)}
                                  className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <span className="px-3 py-2 bg-gray-100 border border-gray-300 rounded text-sm text-gray-600">
                                  BHD
                                </span>
                              </div>
                              <div className="text-xs text-gray-500">
                                Default: {editableData.hook.defaultPrice.toFixed(3)} BHD
                              </div>
                            </div>
                          )}

                          {/* Installation Price */}
                          {editableData.installation && (
                            <div className="space-y-2">
                              <label className="block text-sm font-medium text-gray-700">
                                {editableData.installation.name}
                              </label>
                              <div className="flex gap-2">
                                <input
                                  type="number"
                                  step="0.001"
                                  placeholder={editableData.installation.defaultPrice.toFixed(3)}
                                  value={customPrice?.installationPrice?.toFixed(3) || ''}
                                  onChange={(e) => updateItemPrice(itemId, 'installationPrice', parseFloat(e.target.value) || 0)}
                                  className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <span className="px-3 py-2 bg-gray-100 border border-gray-300 rounded text-sm text-gray-600">
                                  BHD
                                </span>
                              </div>
                              <div className="text-xs text-gray-500">
                                Default: {editableData.installation.defaultPrice.toFixed(3)} BHD
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Accessories */}
                        {editableData.accessories && editableData.accessories.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <h4 className="font-medium text-gray-800 mb-3">Accessories</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {editableData.accessories.map((accessory, accIndex) => (
                                <div key={accIndex} className="space-y-2">
                                  <label className="block text-sm font-medium text-gray-700">
                                    {accessory.name}
                                  </label>
                                  <div className="flex gap-2">
                                    <input
                                      type="number"
                                      step="0.001"
                                      placeholder={accessory.defaultPrice.toFixed(3)}
                                      value={customPrice?.accessoryPrices?.[accessory.name]?.toFixed(3) || ''}
                                      onChange={(e) => updateAccessoryPrice(itemId, accessory.name, parseFloat(e.target.value) || 0)}
                                      className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                    <span className="px-3 py-2 bg-gray-100 border border-gray-300 rounded text-sm text-gray-600">
                                      BHD
                                    </span>
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    Default: {accessory.defaultPrice.toFixed(3)} BHD
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Item Actions */}
                        <div className="mt-4 pt-4 border-t border-gray-200 flex justify-end">
                          <button
                            onClick={() => resetItemPrices(itemId)}
                            className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                          >
                            Reset Item Prices
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-gray-50 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {Object.keys(localPrices).length} items have custom pricing
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemWisePriceEditor;
