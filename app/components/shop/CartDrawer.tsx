'use client';

import { useEffect } from 'react';
import { useCart } from '@/app/contexts/CartContext';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import CartItem from './CartItem';

export default function CartDrawer() {
    const { data: session } = useSession();
    const {
        items,
        subtotal,
        isOpen,
        isLoading,
        closeCart,
        updateQuantity,
        removeItem
    } = useCart();

    // Cerrar con Escape
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeCart();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = '';
        };
    }, [isOpen, closeCart]);

    if (!isOpen) return null;

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black/50 z-40 transition-opacity"
                onClick={closeCart}
            />

            {/* Drawer */}
            <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl z-50 flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Carrito de compras
                    </h2>
                    <button
                        onClick={closeCart}
                        className="p-2 text-gray-400 hover:text-gray-600"
                        aria-label="Cerrar"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4">
                    {!session ? (
                        <div className="text-center py-8">
                            <p className="text-gray-500 mb-4">
                                Inicia sesión para ver tu carrito
                            </p>
                            <Link
                                href="/login"
                                onClick={closeCart}
                                className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                Iniciar sesión
                            </Link>
                        </div>
                    ) : isLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="animate-spin h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full" />
                        </div>
                    ) : items.length === 0 ? (
                        <div className="text-center py-8">
                            <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            <p className="text-gray-500">Tu carrito está vacío</p>
                        </div>
                    ) : (
                        <div>
                            {items.map((item) => (
                                <CartItem
                                    key={item.id}
                                    item={item}
                                    onUpdateQuantity={updateQuantity}
                                    onRemove={removeItem}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                {session && items.length > 0 && (
                    <div className="border-t border-gray-200 p-4 space-y-4">
                        <div className="flex items-center justify-between text-lg font-semibold">
                            <span>Subtotal</span>
                            <span>${subtotal.toFixed(2)}</span>
                        </div>
                        <Link
                            href="/checkout"
                            onClick={closeCart}
                            className="block w-full py-3 px-4 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 transition-colors font-medium"
                        >
                            Proceder al pago
                        </Link>
                        <button
                            onClick={closeCart}
                            className="block w-full py-2 text-center text-gray-600 hover:text-gray-900"
                        >
                            Continuar comprando
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}
