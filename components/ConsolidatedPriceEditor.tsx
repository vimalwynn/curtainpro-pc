import React, { useState, useEffect, useMemo } from 'react';

// Icon components
const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const PrintIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v6a2 2 0 002 2h12a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" clipRule="evenodd" />
  </svg>
);

interface ConsolidatedItem {
  id: string;
  name: string;
  category: 'Fabric' | 'Sheer' | 'Lining' | 'Motor' | 'Accessory' | 'Stitching' | 'Fixing';
  unit: string;
  totalQuantity: number;
  actualPrice: number;
  discountedPrice: number;
  newDiscountPrice?: number;
  totalAmount: number;
  discountedAmount: number;
  newAmount?: number;
}

interface ConsolidatedPriceEditorProps {
  isOpen: boolean;
  onClose: () => void;
  quotationItems: any[];
  productOptions: any[];
  templateOptions: any[];
  calculateActualAmount: (item: any) => number;
  onPricesUpdate: (consolidatedPrices: { [productId: string]: { newPrice: number; category: string } }) => void;
  settings: any;
  quotationNumber?: string;
  clientName?: string;
}

const ConsolidatedPriceEditor: React.FC<ConsolidatedPriceEditorProps> = ({
  isOpen,
  onClose,
  quotationItems,
  productOptions,
  templateOptions,
  calculateActualAmount,
  onPricesUpdate,
  settings,
  quotationNumber = 'N/A',
  clientName = 'N/A'
}) => {
  const [localPrices, setLocalPrices] = useState<{ [productId: string]: number }>({});
  const [searchTerm, setSearchTerm] = useState('');

  // Calculate consolidated items from quotation
  const consolidatedItems = useMemo(() => {
    const itemsMap = new Map<string, ConsolidatedItem>();

    quotationItems.forEach(item => {
      const template = templateOptions.find(t => t.id === item.templateId);
      const widthM = (item.width || 0) / 100;
      const heightM = (item.height || 0) / 100;
      const areaSqM = widthM * heightM;

      // Helper function to get product
      const getProduct = (id: string) => productOptions.find(p => p.id === id);
      const getPrice = (product: any) => product?.discountPrice ?? product?.price ?? 0;

      // Add fabric
      if (item.fabricId && item.fabricId !== 'none') {
        const fabric = getProduct(item.fabricId);
        if (fabric) {
          const key = `fabric-${fabric.id}`;
          let quantity = 0;
          
          if (template?.calculationType === 'square-meter' || fabric.category === 'Blinds') {
            quantity = areaSqM * item.quantity;
          } else {
            const fabricWidthM = fabric.fabricWidth || 1.4;
            const panels = Math.ceil((widthM * item.fullnessFront) / fabricWidthM);
            quantity = panels * (heightM + 0.25) * item.quantity; // 25cm allowance
          }

          if (itemsMap.has(key)) {
            const existing = itemsMap.get(key)!;
            existing.totalQuantity += quantity;
            existing.totalAmount = existing.totalQuantity * existing.actualPrice;
            existing.discountedAmount = existing.totalQuantity * existing.discountedPrice;
          } else {
            itemsMap.set(key, {
              id: fabric.id,
              name: fabric.name,
              category: 'Fabric',
              unit: fabric.unit === 'per-sq-meter' ? 'sqm' : 'meters',
              totalQuantity: quantity,
              actualPrice: fabric.price,
              discountedPrice: getPrice(fabric),
              totalAmount: quantity * fabric.price,
              discountedAmount: quantity * getPrice(fabric)
            });
          }
        }
      }

      // Add sheer
      if (item.sheerId && item.sheerId !== 'none') {
        const sheer = getProduct(item.sheerId);
        if (sheer) {
          const key = `sheer-${sheer.id}`;
          let quantity = 0;
          
          if (template?.calculationType === 'square-meter') {
            quantity = areaSqM * item.quantity;
          } else {
            const sheerWidthM = sheer.fabricWidth || 2.8;
            const panels = Math.ceil((widthM * item.fullnessBack) / sheerWidthM);
            quantity = panels * (heightM + 0.25) * item.quantity;
          }

          if (itemsMap.has(key)) {
            const existing = itemsMap.get(key)!;
            existing.totalQuantity += quantity;
            existing.totalAmount = existing.totalQuantity * existing.actualPrice;
            existing.discountedAmount = existing.totalQuantity * existing.discountedPrice;
          } else {
            itemsMap.set(key, {
              id: sheer.id,
              name: sheer.name,
              category: 'Sheer',
              unit: sheer.unit === 'per-sq-meter' ? 'sqm' : 'meters',
              totalQuantity: quantity,
              actualPrice: sheer.price,
              discountedPrice: getPrice(sheer),
              totalAmount: quantity * sheer.price,
              discountedAmount: quantity * getPrice(sheer)
            });
          }
        }
      }

      // Add lining
      if (item.liningId && item.liningId !== 'none') {
        const lining = getProduct(item.liningId);
        if (lining) {
          const key = `lining-${lining.id}`;
          let quantity = 0;
          
          if (template?.calculationType === 'square-meter') {
            quantity = areaSqM * item.quantity;
          } else {
            const liningWidthM = lining.fabricWidth || 1.4;
            const panels = Math.ceil((widthM * item.fullnessBack) / liningWidthM);
            quantity = panels * (heightM + 0.25) * item.quantity;
          }

          if (itemsMap.has(key)) {
            const existing = itemsMap.get(key)!;
            existing.totalQuantity += quantity;
            existing.totalAmount = existing.totalQuantity * existing.actualPrice;
            existing.discountedAmount = existing.totalQuantity * existing.discountedPrice;
          } else {
            itemsMap.set(key, {
              id: lining.id,
              name: lining.name,
              category: 'Lining',
              unit: lining.unit === 'per-sq-meter' ? 'sqm' : 'meters',
              totalQuantity: quantity,
              actualPrice: lining.price,
              discountedPrice: getPrice(lining),
              totalAmount: quantity * lining.price,
              discountedAmount: quantity * getPrice(lining)
            });
          }
        }
      }

      // Add front motor
      if (item.frontMotorId && item.frontMotorId !== 'none') {
        const motor = getProduct(item.frontMotorId);
        if (motor) {
          const key = `motor-${motor.id}`;
          const quantity = item.quantity;

          if (itemsMap.has(key)) {
            const existing = itemsMap.get(key)!;
            existing.totalQuantity += quantity;
            existing.totalAmount = existing.totalQuantity * existing.actualPrice;
            existing.discountedAmount = existing.totalQuantity * existing.discountedPrice;
          } else {
            itemsMap.set(key, {
              id: motor.id,
              name: motor.name,
              category: 'Motor',
              unit: 'pieces',
              totalQuantity: quantity,
              actualPrice: motor.price,
              discountedPrice: getPrice(motor),
              totalAmount: quantity * motor.price,
              discountedAmount: quantity * getPrice(motor)
            });
          }
        }
      }

      // Add back motor (if different from front)
      if (item.backMotorId && item.backMotorId !== 'none' && item.backMotorId !== item.frontMotorId) {
        const motor = getProduct(item.backMotorId);
        if (motor) {
          const key = `motor-${motor.id}`;
          const quantity = item.quantity;

          if (itemsMap.has(key)) {
            const existing = itemsMap.get(key)!;
            existing.totalQuantity += quantity;
            existing.totalAmount = existing.totalQuantity * existing.actualPrice;
            existing.discountedAmount = existing.totalQuantity * existing.discountedPrice;
          } else {
            itemsMap.set(key, {
              id: motor.id,
              name: motor.name,
              category: 'Motor',
              unit: 'pieces',
              totalQuantity: quantity,
              actualPrice: motor.price,
              discountedPrice: getPrice(motor),
              totalAmount: quantity * motor.price,
              discountedAmount: quantity * getPrice(motor)
            });
          }
        }
      }

      // Add stitching costs
      const getStitchingCharge = (heightCm: number) => {
        const thresholdHeight = settings?.stitchingConfig?.thresholdHeight || 300;
        const extraChargePerPanel = settings?.stitchingConfig?.extraChargePerPanel || 75;
        
        if (heightCm > thresholdHeight) {
          const extraMeters = Math.floor((heightCm - thresholdHeight) / 100);
          return extraMeters * extraChargePerPanel;
        }
        return 0;
      };

      const stitchingCharge = getStitchingCharge(item.height);
      if (stitchingCharge > 0) {
        const key = 'stitching-charge';
        const fabric = getProduct(item.fabricId);
        const sheer = getProduct(item.sheerId);
        
        let panels = 0;
        if (fabric && template?.calculationType !== 'square-meter' && fabric.category !== 'Blinds') {
          const fabricWidthM = fabric.fabricWidth || 1.4;
          panels += Math.ceil((widthM * item.fullnessFront) / fabricWidthM);
        }
        if (sheer && template?.calculationType !== 'square-meter') {
          const sheerWidthM = sheer.fabricWidth || 2.8;
          panels += Math.ceil((widthM * item.fullnessBack) / sheerWidthM);
        }

        const totalStitchingCost = panels * stitchingCharge * item.quantity;

        if (itemsMap.has(key)) {
          const existing = itemsMap.get(key)!;
          existing.totalQuantity += panels * item.quantity;
          existing.totalAmount += totalStitchingCost;
          existing.discountedAmount += totalStitchingCost;
        } else {
          itemsMap.set(key, {
            id: 'stitching',
            name: 'Extra Height Stitching',
            category: 'Stitching',
            unit: 'panels',
            totalQuantity: panels * item.quantity,
            actualPrice: stitchingCharge,
            discountedPrice: stitchingCharge,
            totalAmount: totalStitchingCost,
            discountedAmount: totalStitchingCost
          });
        }
      }

      // Add template stitching charges
      if (template?.stitchingPricePerPanelFabric) {
        const key = 'template-stitching-fabric';
        const fabric = getProduct(item.fabricId);
        let panels = 0;
        
        if (fabric && template?.calculationType !== 'square-meter' && fabric.category !== 'Blinds') {
          const fabricWidthM = fabric.fabricWidth || 1.4;
          panels = Math.ceil((widthM * item.fullnessFront) / fabricWidthM);
        }

        const totalCost = panels * template.stitchingPricePerPanelFabric * item.quantity;

        if (itemsMap.has(key)) {
          const existing = itemsMap.get(key)!;
          existing.totalQuantity += panels * item.quantity;
          existing.totalAmount += totalCost;
          existing.discountedAmount += totalCost;
        } else {
          itemsMap.set(key, {
            id: 'template-stitching-fabric',
            name: 'Fabric Stitching',
            category: 'Stitching',
            unit: 'panels',
            totalQuantity: panels * item.quantity,
            actualPrice: template.stitchingPricePerPanelFabric,
            discountedPrice: template.stitchingPricePerPanelFabric,
            totalAmount: totalCost,
            discountedAmount: totalCost
          });
        }
      }

      // Add fixing costs
      if (template?.fixingPricePerSqM) {
        const key = 'fixing-cost';
        const totalFixingCost = areaSqM * template.fixingPricePerSqM * item.quantity;

        if (itemsMap.has(key)) {
          const existing = itemsMap.get(key)!;
          existing.totalQuantity += areaSqM * item.quantity;
          existing.totalAmount += totalFixingCost;
          existing.discountedAmount += totalFixingCost;
        } else {
          itemsMap.set(key, {
            id: 'fixing',
            name: 'Fixing Cost',
            category: 'Fixing',
            unit: 'sqm',
            totalQuantity: areaSqM * item.quantity,
            actualPrice: template.fixingPricePerSqM,
            discountedPrice: template.fixingPricePerSqM,
            totalAmount: totalFixingCost,
            discountedAmount: totalFixingCost
          });
        }
      }
    });

    return Array.from(itemsMap.values()).map(item => ({
      ...item,
      newAmount: item.newDiscountPrice ? item.totalQuantity * item.newDiscountPrice : undefined
    }));
  }, [quotationItems, productOptions, templateOptions, settings]);

  // Filter consolidated items
  const filteredItems = consolidatedItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Group by category
  const groupedItems = filteredItems.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, ConsolidatedItem[]>);

  const updatePrice = (productId: string, newPrice: number, category: string) => {
    setLocalPrices(prev => ({
      ...prev,
      [productId]: newPrice
    }));

    // Update the consolidated item
    const item = consolidatedItems.find(i => i.id === productId);
    if (item) {
      item.newDiscountPrice = newPrice;
      item.newAmount = item.totalQuantity * newPrice;
    }
  };

  const handleSave = () => {
    const consolidatedPrices: { [productId: string]: { newPrice: number; category: string } } = {};
    
    Object.entries(localPrices).forEach(([productId, newPrice]) => {
      const item = consolidatedItems.find(i => i.id === productId);
      if (item && typeof newPrice === 'number') {
        consolidatedPrices[productId] = {
          newPrice: newPrice,
          category: item.category
        };
      }
    });

    onPricesUpdate(consolidatedPrices);
    onClose();
  };

  const handleReset = () => {
    setLocalPrices({});
    consolidatedItems.forEach(item => {
      item.newDiscountPrice = undefined;
      item.newAmount = undefined;
    });
  };

  const formatCurrency = (amount: number) => `${amount.toFixed(3)} BHD`;
  const formatQuantity = (qty: number, unit: string) => `${qty.toFixed(2)} ${unit}`;

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen) return null;

  const categoryOrder = ['Fabric', 'Sheer', 'Lining', 'Motor', 'Accessory', 'Stitching', 'Fixing'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <style>{`
        @media print {
          * {
            visibility: hidden;
          }
          .printable-area, .printable-area * {
            visibility: visible;
          }
          .printable-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white;
            padding: 20px;
            box-shadow: none;
            border-radius: 0;
            max-height: none;
            overflow: visible;
          }
          .no-print {
            display: none !important;
          }
          body {
            background: white;
          }
          table {
            border-collapse: collapse;
          }
          th, td {
            border: 1px solid #000 !important;
            padding: 8px !important;
          }
          .print-header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
          }
          .print-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
            font-size: 14px;
          }
        }
      `}</style>
      <div className="bg-white rounded-lg max-w-7xl w-full max-h-[90vh] flex flex-col printable-area">
        
        {/* Print Header (only visible when printing) */}
        <div className="print-header hidden print:block">
          <h1 className="text-2xl font-bold">PRICE BREAKDOWN REPORT</h1>
          <div className="print-info mt-4">
            <div>
              <strong>Quotation:</strong> {quotationNumber}<br/>
              <strong>Client:</strong> {clientName}
            </div>
            <div>
              <strong>Date:</strong> {new Date().toLocaleDateString()}<br/>
              <strong>Time:</strong> {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="no-print flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Consolidated Price Editor</h2>
            <p className="text-gray-600 mt-1">View and edit prices for all products used in this quotation</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <PrintIcon className="w-4 h-4" />
              Print Report
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <CloseIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Search and Controls */}
        <div className="p-6 border-b bg-gray-50">
          <div className="flex gap-4 items-center">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search products by name or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Reset All Prices
            </button>
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-6">
          {categoryOrder.map(category => {
            const items = groupedItems[category];
            if (!items || items.length === 0) return null;

            const categoryTotal = items.reduce((sum, item) => sum + (item.newAmount ?? item.discountedAmount), 0);

            return (
              <div key={category} className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-800 uppercase tracking-wide">
                    {category}
                  </h3>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Category Total</div>
                    <div className="text-lg font-bold text-blue-600">
                      {formatCurrency(categoryTotal)}
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border border-gray-200 rounded-lg">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">Product Name</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b">Total Qty</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700 border-b">Actual Price</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700 border-b">Current Price</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700 border-b">New Price</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700 border-b">Total Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, index) => (
                        <tr key={item.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-4 py-3 border-b">
                            <div className="font-medium text-gray-800">{item.name}</div>
                          </td>
                          <td className="px-4 py-3 text-center border-b">
                            <div className="text-sm text-gray-600">
                              {formatQuantity(item.totalQuantity, item.unit)}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right border-b">
                            <div className="text-sm text-gray-600">
                              {formatCurrency(item.actualPrice)}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right border-b">
                            <div className="text-sm font-medium text-gray-800">
                              {formatCurrency(item.discountedPrice)}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right border-b">
                            <input
                              type="number"
                              step="0.001"
                              placeholder={item.discountedPrice.toFixed(3)}
                              value={localPrices[item.id]?.toFixed(3) || ''}
                              onChange={(e) => updatePrice(item.id, parseFloat(e.target.value) || 0, item.category)}
                              className="w-24 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent text-right"
                            />
                          </td>
                          <td className="px-4 py-3 text-right border-b">
                            <div className="text-sm font-bold text-gray-800">
                              {formatCurrency(item.newAmount ?? item.discountedAmount)}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}

          {Object.keys(groupedItems).length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {searchTerm ? 'No products match your search' : 'No products found in this quotation'}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="no-print p-6 border-t bg-gray-50 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {Object.keys(localPrices).length} products have custom pricing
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

        {/* Print Footer (only visible when printing) */}
        <div className="hidden print:block mt-8 pt-4 border-t-2 border-black text-sm">
          <div className="grid grid-cols-2 gap-8 mb-4">
            <div>
              <h4 className="font-bold mb-2">PRICING SUMMARY</h4>
              {categoryOrder.map(category => {
                const items = groupedItems[category];
                if (!items || items.length === 0) return null;
                const categoryTotal = items.reduce((sum, item) => sum + (item.newAmount ?? item.discountedAmount), 0);
                return (
                  <div key={category} className="flex justify-between">
                    <span>{category}:</span>
                    <span className="font-medium">{formatCurrency(categoryTotal)}</span>
                  </div>
                );
              })}
              <div className="border-t mt-2 pt-2 flex justify-between font-bold">
                <span>TOTAL:</span>
                <span>{formatCurrency(
                  categoryOrder.reduce((totalSum, category) => {
                    const items = groupedItems[category];
                    if (!items || items.length === 0) return totalSum;
                    return totalSum + items.reduce((sum, item) => sum + (item.newAmount ?? item.discountedAmount), 0);
                  }, 0)
                )}</span>
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-2">APPROVAL</h4>
              <div className="space-y-3">
                <div className="flex justify-between border-b pb-1">
                  <span>Prepared by:</span>
                  <span className="border-b border-dotted flex-1 ml-2"></span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span>Checked by:</span>
                  <span className="border-b border-dotted flex-1 ml-2"></span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span>Approved by:</span>
                  <span className="border-b border-dotted flex-1 ml-2"></span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span>Date:</span>
                  <span className="border-b border-dotted flex-1 ml-2"></span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex justify-between">
            <div>
              <strong>Total Products with Custom Pricing:</strong> {Object.keys(localPrices).length}
            </div>
            <div>
              <strong>Report Generated:</strong> {new Date().toLocaleString()}
            </div>
          </div>
          <div className="mt-4 text-xs text-gray-600">
            This report shows the consolidated pricing breakdown for all products used in the quotation.
            Actual Price = Original product price | Current Price = Price with existing discounts | New Price = Custom pricing
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsolidatedPriceEditor;
