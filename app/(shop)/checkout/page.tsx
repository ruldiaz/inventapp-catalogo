'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/app/contexts/CartContext';
import Link from 'next/link';

interface ValidationIssue {
    productId: string;
    productName: string;
    issue: 'out_of_stock' | 'low_stock' | 'price_changed';
    details: string;
}

export default function CheckoutPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const { items, subtotal, itemCount, refreshCart } = useCart();

    const [shippingName, setShippingName] = useState('');
    const [shippingAddress, setShippingAddress] = useState('');
    const [shippingCity, setShippingCity] = useState('');
    const [shippingState, setShippingState] = useState('');
    const [shippingZip, setShippingZip] = useState('');
    const [shippingPhone, setShippingPhone] = useState('');
    const [notes, setNotes] = useState('');
    const [emailUpdates, setEmailUpdates] = useState(true);
    const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
    const [loading, setLoading] = useState(false);
    const [validating, setValidating] = useState(true);
    const [error, setError] = useState('');
    const [issues, setIssues] = useState<ValidationIssue[]>([]);

    const shippingCost = shippingMethod === 'express' ? 150 : (subtotal >= 500 ? 0 : 99);
    const total = subtotal + shippingCost;

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login?redirect=/checkout');
        }
    }, [status, router]);

    useEffect(() => {
        if (session?.user?.name) {
            setShippingName(session.user.name);
        }
    }, [session]);

    useEffect(() => {
        const validateCart = async () => {
            if (status !== 'authenticated' || itemCount === 0) {
                setValidating(false);
                return;
            }

            try {
                const response = await fetch('/api/shop/checkout/validate', {
                    method: 'POST',
                });
                const result = await response.json();

                if (result.success && result.data?.issues) {
                    setIssues(result.data.issues);
                }
            } catch (err) {
                console.error('Error validando carrito:', err);
            } finally {
                setValidating(false);
            }
        };

        validateCart();
    }, [status, itemCount]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const fullAddress = `${shippingAddress}, ${shippingCity}, ${shippingState} ${shippingZip}`;

        try {
            const response = await fetch('/api/shop/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    shippingName,
                    shippingAddress: fullAddress,
                    shippingPhone: shippingPhone || undefined,
                    notes: notes || undefined,
                }),
            });

            const result = await response.json();

            if (result.success) {
                await refreshCart();
                router.push(`/checkout/confirmation/${result.data.orderId}`);
            } else {
                setError(result.error || 'Error al procesar el pedido');
                if (result.details) {
                    setError(result.error + ': ' + result.details.join(', '));
                }
            }
        } catch {
            setError('Error al procesar el pedido');
        } finally {
            setLoading(false);
        }
    };

    if (status === 'loading' || validating) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" />
            </div>
        );
    }

    if (itemCount === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
                <div className="text-center">
                    <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Tu carrito está vacío</h2>
                    <p className="text-gray-500 mb-4">Agrega productos para continuar</p>
                    <Link
                        href="/products"
                        className="inline-block px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium"
                    >
                        Ver productos
                    </Link>
                </div>
            </div>
        );
    }

    const hasBlockingIssues = issues.some(i => i.issue === 'out_of_stock' || i.issue === 'low_stock');

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header with Progress */}
            <header className="bg-white border-b border-gray-200">
                <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
                    <Link href="/" className="text-2xl font-bold text-gray-900">
                        inventapp
                    </Link>

                    {/* Stepper */}
                    <div className="hidden sm:flex items-center gap-3">
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center">
                                <span className="text-white text-xs font-semibold">1</span>
                            </div>
                            <span className="text-sm font-semibold text-gray-900">Envío</span>
                        </div>
                        <div className="w-10 h-0.5 bg-gray-200"></div>
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center">
                                <span className="text-gray-400 text-xs font-semibold">2</span>
                            </div>
                            <span className="text-sm text-gray-400">Pago</span>
                        </div>
                        <div className="w-10 h-0.5 bg-gray-200"></div>
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center">
                                <span className="text-gray-400 text-xs font-semibold">3</span>
                            </div>
                            <span className="text-sm text-gray-400">Confirmación</span>
                        </div>
                    </div>

                    <Link href="/cart" className="text-sm text-gray-500 hover:text-gray-700">
                        Volver al carrito
                    </Link>
                </div>
            </header>

            <div className="max-w-6xl mx-auto px-6 py-10">
                {/* Alerts */}
                {issues.length > 0 && (
                    <div className="mb-8 bg-amber-50 border border-amber-200 rounded-xl p-5">
                        <h3 className="font-semibold text-amber-800 mb-2">Atención</h3>
                        <ul className="text-sm text-amber-700 space-y-1">
                            {issues.map((issue, idx) => (
                                <li key={idx}>
                                    <strong>{issue.productName}:</strong> {issue.details}
                                </li>
                            ))}
                        </ul>
                        {hasBlockingIssues && (
                            <p className="mt-3 text-sm text-amber-800">
                                Por favor, ajusta tu carrito antes de continuar.
                            </p>
                        )}
                    </div>
                )}

                {error && (
                    <div className="mb-8 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl">
                        {error}
                    </div>
                )}

                <div className="flex flex-col lg:flex-row gap-10">
                    {/* Left Column - Form */}
                    <div className="flex-1 min-w-0">
                        <form onSubmit={handleSubmit}>
                            {/* Contact Info */}
                            <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-6">
                                <h2 className="text-xl font-semibold text-gray-900 mb-6">Información de contacto</h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Correo electrónico
                                        </label>
                                        <input
                                            type="email"
                                            value={session?.user?.email || ''}
                                            disabled
                                            className="w-full px-4 py-3.5 border border-gray-300 rounded-xl bg-gray-50 text-gray-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Teléfono
                                        </label>
                                        <input
                                            type="tel"
                                            value={shippingPhone}
                                            onChange={(e) => setShippingPhone(e.target.value)}
                                            placeholder="+52 55 1234 5678"
                                            className="w-full px-4 py-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        />
                                    </div>
                                </div>

                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={emailUpdates}
                                        onChange={(e) => setEmailUpdates(e.target.checked)}
                                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-sm text-gray-600">Recibir actualizaciones del pedido por email</span>
                                </label>
                            </div>

                            {/* Shipping Address */}
                            <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-6">
                                <h2 className="text-xl font-semibold text-gray-900 mb-6">Dirección de envío</h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Nombre completo *
                                        </label>
                                        <input
                                            type="text"
                                            value={shippingName}
                                            onChange={(e) => setShippingName(e.target.value)}
                                            required
                                            placeholder="Juan Pérez García"
                                            className="w-full px-4 py-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Dirección *
                                        </label>
                                        <input
                                            type="text"
                                            value={shippingAddress}
                                            onChange={(e) => setShippingAddress(e.target.value)}
                                            required
                                            placeholder="Calle, número, colonia"
                                            className="w-full px-4 py-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Ciudad *
                                        </label>
                                        <input
                                            type="text"
                                            value={shippingCity}
                                            onChange={(e) => setShippingCity(e.target.value)}
                                            required
                                            placeholder="Ciudad de México"
                                            className="w-full px-4 py-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Estado *
                                        </label>
                                        <select
                                            value={shippingState}
                                            onChange={(e) => setShippingState(e.target.value)}
                                            required
                                            className="w-full px-4 py-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
                                        >
                                            <option value="">Seleccionar estado</option>
                                            <option value="CDMX">Ciudad de México</option>
                                            <option value="EDOMEX">Estado de México</option>
                                            <option value="JAL">Jalisco</option>
                                            <option value="NL">Nuevo León</option>
                                            <option value="PUE">Puebla</option>
                                            <option value="GTO">Guanajuato</option>
                                            <option value="QRO">Querétaro</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Código postal *
                                        </label>
                                        <input
                                            type="text"
                                            value={shippingZip}
                                            onChange={(e) => setShippingZip(e.target.value)}
                                            required
                                            placeholder="06600"
                                            className="w-full px-4 py-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            País
                                        </label>
                                        <select
                                            disabled
                                            className="w-full px-4 py-3.5 border border-gray-300 rounded-xl bg-gray-50 text-gray-500"
                                        >
                                            <option>México</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="mt-5">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Notas de entrega <span className="text-gray-400 font-normal">(opcional)</span>
                                    </label>
                                    <textarea
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        placeholder="Instrucciones especiales para la entrega..."
                                        className="w-full px-4 py-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none h-20"
                                    />
                                </div>
                            </div>

                            {/* Shipping Method */}
                            <div className="bg-white rounded-2xl border border-gray-200 p-8">
                                <h2 className="text-xl font-semibold text-gray-900 mb-6">Método de envío</h2>

                                <div className="flex flex-col gap-3">
                                    <label className={`flex items-center gap-4 p-5 border-2 rounded-xl cursor-pointer transition-colors ${
                                        shippingMethod === 'standard' ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                                    }`}>
                                        <input
                                            type="radio"
                                            name="shipping"
                                            checked={shippingMethod === 'standard'}
                                            onChange={() => setShippingMethod('standard')}
                                            className="w-5 h-5 text-blue-600"
                                        />
                                        <div className="flex-1">
                                            <div className="font-semibold text-gray-900">Envío estándar</div>
                                            <div className="text-sm text-gray-500">3-5 días hábiles</div>
                                        </div>
                                        <div className={`font-semibold ${subtotal >= 500 ? 'text-green-600' : 'text-gray-900'}`}>
                                            {subtotal >= 500 ? 'Gratis' : '$99.00'}
                                        </div>
                                    </label>

                                    <label className={`flex items-center gap-4 p-5 border-2 rounded-xl cursor-pointer transition-colors ${
                                        shippingMethod === 'express' ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                                    }`}>
                                        <input
                                            type="radio"
                                            name="shipping"
                                            checked={shippingMethod === 'express'}
                                            onChange={() => setShippingMethod('express')}
                                            className="w-5 h-5 text-blue-600"
                                        />
                                        <div className="flex-1">
                                            <div className="font-semibold text-gray-900">Envío express</div>
                                            <div className="text-sm text-gray-500">1-2 días hábiles</div>
                                        </div>
                                        <div className="font-semibold text-gray-900">$150.00</div>
                                    </label>
                                </div>
                            </div>

                            {/* Mobile Submit Button */}
                            <button
                                type="submit"
                                disabled={loading || hasBlockingIssues}
                                className="lg:hidden w-full mt-6 py-4 bg-blue-600 text-white text-base font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {loading ? 'Procesando...' : `Confirmar pedido • $${total.toFixed(2)}`}
                            </button>
                        </form>
                    </div>

                    {/* Right Column - Order Summary */}
                    <div className="w-full lg:w-[400px] flex-shrink-0">
                        <div className="bg-white rounded-2xl border border-gray-200 p-8 lg:sticky lg:top-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-6">Resumen del pedido</h2>

                            {/* Items */}
                            <div className="flex flex-col gap-4 pb-6 border-b border-gray-200">
                                {items.map((item) => (
                                    <div key={item.id} className="flex gap-4">
                                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center relative">
                                            <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={1.5} />
                                            </svg>
                                            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gray-700 text-white text-xs font-semibold rounded-full flex items-center justify-center">
                                                {item.quantity}
                                            </span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium text-gray-900 truncate">
                                                {item.productName}
                                            </div>
                                            <div className="text-xs text-gray-500 mt-0.5">
                                                SKU: {item.productSku}
                                            </div>
                                        </div>
                                        <div className="text-sm font-semibold text-gray-900">
                                            ${(Number(item.priceSnapshot) * item.quantity).toFixed(2)}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Totals */}
                            <div className="py-6 border-b border-gray-200 flex flex-col gap-3">
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-500">Subtotal ({itemCount} productos)</span>
                                    <span className="text-sm font-medium text-gray-900">${subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-500">Envío</span>
                                    <span className={`text-sm font-medium ${shippingCost === 0 ? 'text-green-600' : 'text-gray-900'}`}>
                                        {shippingCost === 0 ? 'Gratis' : `$${shippingCost.toFixed(2)}`}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-500">IVA incluido</span>
                                    <span className="text-sm font-medium text-gray-900">${(total * 0.16).toFixed(2)}</span>
                                </div>
                            </div>

                            {/* Total */}
                            <div className="flex justify-between py-6 border-b border-gray-200">
                                <span className="text-lg font-semibold text-gray-900">Total</span>
                                <span className="text-2xl font-bold text-gray-900">${total.toFixed(2)}</span>
                            </div>

                            {/* CTA */}
                            <button
                                type="submit"
                                form="checkout-form"
                                onClick={handleSubmit}
                                disabled={loading || hasBlockingIssues}
                                className="hidden lg:block w-full py-4 bg-blue-600 text-white text-base font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-6"
                            >
                                {loading ? 'Procesando...' : 'Confirmar pedido'}
                            </button>

                            {/* Trust badges */}
                            <div className="mt-5 flex flex-col gap-2.5">
                                <div className="flex items-center gap-2">
                                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                    <span className="text-xs text-gray-500">Pago 100% seguro</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span className="text-xs text-gray-500">Garantía de devolución de 30 días</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
