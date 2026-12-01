'use client';

import { useState } from 'react';
import Image from 'next/image';
import QuantitySelector from './QuantitySelector';
import type { ShopCartItemWithProduct } from '@/lib/shop-types';

interface CartItemProps {
    item: ShopCartItemWithProduct;
    onUpdateQuantity: (itemId: string, quantity: number) => Promise<boolean>;
    onRemove: (itemId: string) => Promise<boolean>;
}

export default function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
    const [loading, setLoading] = useState(false);

    const handleQuantityChange = async (newQuantity: number) => {
        setLoading(true);
        await onUpdateQuantity(item.id, newQuantity);
        setLoading(false);
    };

    const handleRemove = async () => {
        setLoading(true);
        await onRemove(item.id);
        setLoading(false);
    };

    const itemTotal = Number(item.priceSnapshot) * item.quantity;

    return (
        <div className={`flex gap-3 py-4 border-b border-gray-100 ${loading ? 'opacity-50' : ''}`}>
            {/* Imagen */}
            <div className="w-16 h-16 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                {item.productImage ? (
                    <Image
                        src={item.productImage}
                        alt={item.productName}
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                        unoptimized={item.productImage.startsWith('http')}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-gray-900 truncate">
                    {item.productName}
                </h4>
                {item.productSku && (
                    <p className="text-xs text-gray-500 font-mono">{item.productSku}</p>
                )}
                <p className="text-sm font-semibold text-gray-900 mt-1">
                    ${Number(item.priceSnapshot).toFixed(2)}
                </p>

                <div className="flex items-center justify-between mt-2">
                    <QuantitySelector
                        quantity={item.quantity}
                        maxQuantity={item.productStock}
                        onChange={handleQuantityChange}
                        disabled={loading}
                        size="sm"
                    />
                    <button
                        onClick={handleRemove}
                        disabled={loading}
                        className="text-red-500 hover:text-red-700 p-1 disabled:opacity-50"
                        aria-label="Eliminar"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Total */}
            <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">
                    ${itemTotal.toFixed(2)}
                </p>
            </div>
        </div>
    );
}
