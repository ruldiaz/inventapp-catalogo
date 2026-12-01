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
    const [shippingPhone, setShippingPhone] = useState('');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [validating, setValidating] = useState(true);
    const [error, setError] = useState('');
    const [issues, setIssues] = useState<ValidationIssue[]>([]);

    // Redirigir si no está autenticado
    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login?redirect=/checkout');
        }
    }, [status, router]);

    // Pre-llenar nombre del usuario
    useEffect(() => {
        if (session?.user?.name) {
            setShippingName(session.user.name);
        }
    }, [session]);

    // Validar carrito al cargar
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

        try {
            const response = await fetch('/api/shop/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    shippingName,
                    shippingAddress,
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
                        className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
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
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-4xl mx-auto px-6 py-4">
                    <Link href="/products" className="text-blue-600 hover:underline text-sm">
                        ← Volver al catálogo
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-900 mt-2">Checkout</h1>
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-6">
                {/* Alertas de problemas */}
                {issues.length > 0 && (
                    <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <h3 className="font-medium text-yellow-800 mb-2">Atención</h3>
                        <ul className="text-sm text-yellow-700 space-y-1">
                            {issues.map((issue, idx) => (
                                <li key={idx}>
                                    <strong>{issue.productName}:</strong> {issue.details}
                                </li>
                            ))}
                        </ul>
                        {hasBlockingIssues && (
                            <p className="mt-2 text-sm text-yellow-800">
                                Por favor, ajusta tu carrito antes de continuar.
                            </p>
                        )}
                    </div>
                )}

                {error && (
                    <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Formulario de envío */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Datos de envío
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="shippingName" className="block text-sm font-medium text-gray-700 mb-1">
                                    Nombre completo *
                                </label>
                                <input
                                    id="shippingName"
                                    type="text"
                                    value={shippingName}
                                    onChange={(e) => setShippingName(e.target.value)}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                />
                            </div>

                            <div>
                                <label htmlFor="shippingAddress" className="block text-sm font-medium text-gray-700 mb-1">
                                    Dirección de envío *
                                </label>
                                <textarea
                                    id="shippingAddress"
                                    value={shippingAddress}
                                    onChange={(e) => setShippingAddress(e.target.value)}
                                    required
                                    rows={3}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                                    placeholder="Calle, número, colonia, CP, ciudad"
                                />
                            </div>

                            <div>
                                <label htmlFor="shippingPhone" className="block text-sm font-medium text-gray-700 mb-1">
                                    Teléfono de contacto
                                </label>
                                <input
                                    id="shippingPhone"
                                    type="tel"
                                    value={shippingPhone}
                                    onChange={(e) => setShippingPhone(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                />
                            </div>

                            <div>
                                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                                    Notas del pedido
                                </label>
                                <textarea
                                    id="notes"
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    rows={2}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                                    placeholder="Instrucciones especiales de entrega..."
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || hasBlockingIssues}
                                className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                            >
                                {loading ? 'Procesando...' : 'Confirmar pedido'}
                            </button>
                        </form>
                    </div>

                    {/* Resumen del pedido */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Resumen del pedido
                        </h2>

                        <div className="space-y-3 mb-4">
                            {items.map((item) => (
                                <div key={item.id} className="flex justify-between text-sm">
                                    <span className="text-gray-600">
                                        {item.productName} x{item.quantity}
                                    </span>
                                    <span className="font-medium text-gray-900">
                                        ${(Number(item.priceSnapshot) * item.quantity).toFixed(2)}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-gray-200 pt-4 space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Subtotal</span>
                                <span className="text-gray-900">${subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Envío</span>
                                <span className="text-gray-900">Por definir</span>
                            </div>
                            <div className="flex justify-between text-lg font-semibold pt-2 border-t border-gray-200">
                                <span>Total</span>
                                <span>${subtotal.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
