'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCart } from '@/app/contexts/CartContext';
import Header from '@/app/components/landing/Header';

export default function CartPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const { items, isLoading, updateQuantity, removeItem, clearCart, subtotal } = useCart();

    if (status === 'loading' || isLoading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="max-w-7xl mx-auto px-6 py-32 text-center">
                    <div className="text-gray-500">Cargando carrito...</div>
                </div>
            </div>
        );
    }

    if (!session) {
        router.push('/login');
        return null;
    }

    const total = subtotal;
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const freeShipping = subtotal >= 500;

    if (items.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="max-w-7xl mx-auto px-6 py-32 text-center">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                        <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Tu carrito está vacío</h2>
                    <p className="text-gray-500 mb-8">Agrega productos para comenzar tu compra</p>
                    <Link
                        href="/products"
                        className="inline-block px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Ver productos
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Title */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Carrito de compras</h1>
                    <p className="text-gray-500">{itemCount} {itemCount === 1 ? 'producto' : 'productos'} en tu carrito</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 flex flex-col gap-4">
                        {items.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white rounded-2xl border border-gray-200 p-6 flex gap-6"
                            >
                                {/* Image */}
                                <div className="w-28 h-28 bg-gray-100 rounded-xl flex-shrink-0 flex items-center justify-center">
                                    <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={1.5} />
                                        <circle cx="8.5" cy="8.5" r="1.5" strokeWidth={1.5} />
                                        <path d="M21 15l-5-5L5 21" strokeWidth={1.5} />
                                    </svg>
                                </div>

                                {/* Info */}
                                <div className="flex-1 flex flex-col gap-2">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-base font-semibold text-gray-900">
                                                {item.productName || 'Producto'}
                                            </h3>
                                            <span className="text-xs text-gray-500 font-mono">
                                                SKU: {item.productSku || '-'}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                            aria-label="Eliminar"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>

                                    <div className="flex justify-between items-center mt-auto">
                                        {/* Quantity */}
                                        <div className="flex items-center">
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                disabled={item.quantity <= 1}
                                                className="w-9 h-9 border border-gray-300 rounded-l-lg bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                −
                                            </button>
                                            <input
                                                type="text"
                                                value={item.quantity}
                                                readOnly
                                                className="w-12 h-9 border-y border-gray-300 text-center text-sm font-medium"
                                            />
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                className="w-9 h-9 border border-gray-300 rounded-r-lg bg-white text-gray-600 hover:bg-gray-50"
                                            >
                                                +
                                            </button>
                                        </div>

                                        {/* Price */}
                                        <div className="text-right">
                                            <div className="text-xs text-gray-500">
                                                ${Number(item.priceSnapshot).toFixed(2)} c/u
                                            </div>
                                            <div className="text-lg font-bold text-gray-900">
                                                ${(Number(item.priceSnapshot) * item.quantity).toFixed(2)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Clear Cart */}
                        <button
                            onClick={clearCart}
                            className="self-start px-5 py-3 text-sm font-medium text-red-600 bg-transparent border border-red-200 rounded-lg hover:bg-red-50 transition-colors flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Vaciar carrito
                        </button>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl border border-gray-200 p-8 sticky top-24">
                            <h2 className="text-xl font-semibold text-gray-900 mb-6">Resumen del pedido</h2>

                            <div className="flex flex-col gap-4 pb-6 border-b border-gray-200">
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Subtotal ({itemCount} productos)</span>
                                    <span className="font-medium text-gray-900">${total.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Envío</span>
                                    <span className={`font-medium ${freeShipping ? 'text-green-600' : 'text-gray-900'}`}>
                                        {freeShipping ? 'Gratis' : 'Calcular en checkout'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex justify-between py-6 border-b border-gray-200">
                                <span className="text-lg font-semibold text-gray-900">Total</span>
                                <span className="text-2xl font-bold text-gray-900">${total.toFixed(2)}</span>
                            </div>

                            <div className="mt-6 flex flex-col gap-3">
                                <Link
                                    href="/checkout"
                                    className="w-full py-4 text-center text-white font-semibold bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors"
                                >
                                    Proceder al checkout
                                </Link>
                                <Link
                                    href="/products"
                                    className="text-center text-sm text-gray-500 hover:text-gray-700"
                                >
                                    ← Continuar comprando
                                </Link>
                            </div>

                            {/* Trust badges */}
                            <div className="mt-6 pt-6 border-t border-gray-200 flex flex-col gap-3">
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                    Pago 100% seguro
                                </div>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    Envío gratis en compras +$500
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
