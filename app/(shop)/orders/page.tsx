'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Order {
    id: string;
    status: string;
    total: number;
    createdAt: string;
    itemCount: number;
}

interface Pagination {
    page: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
}

const statusLabels: Record<string, { label: string; color: string }> = {
    pending: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
    confirmed: { label: 'Confirmado', color: 'bg-blue-100 text-blue-800' },
    processing: { label: 'En proceso', color: 'bg-purple-100 text-purple-800' },
    shipped: { label: 'Enviado', color: 'bg-indigo-100 text-indigo-800' },
    delivered: { label: 'Entregado', color: 'bg-green-100 text-green-800' },
    cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800' }
};

export default function OrdersPage() {
    const { status } = useSession();
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login?redirect=/orders');
        }
    }, [status, router]);

    useEffect(() => {
        const fetchOrders = async () => {
            if (status !== 'authenticated') return;

            setLoading(true);
            try {
                const response = await fetch(`/api/shop/orders?page=${currentPage}&limit=10`);
                const result = await response.json();

                if (result.success) {
                    setOrders(result.data);
                    setPagination(result.pagination);
                }
            } catch (error) {
                console.error('Error al cargar pedidos:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [status, currentPage]);

    if (status === 'loading' || loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-4xl mx-auto px-6 py-4">
                    <Link href="/products" className="text-blue-600 hover:underline text-sm">
                        ← Volver al catálogo
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-900 mt-2">Mis pedidos</h1>
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-6">
                {orders.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
                        <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">No tienes pedidos</h2>
                        <p className="text-gray-500 mb-4">Cuando realices un pedido, aparecerá aquí</p>
                        <Link
                            href="/products"
                            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            Ver productos
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="space-y-4">
                            {orders.map((order) => {
                                const statusInfo = statusLabels[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-800' };

                                return (
                                    <Link
                                        key={order.id}
                                        href={`/orders/${order.id}`}
                                        className="block bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:border-blue-300 hover:shadow-md transition-all"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <div className="flex items-center gap-3 mb-2">
                                                    <span className="font-mono text-sm text-gray-500">
                                                        #{order.id.slice(0, 8)}
                                                    </span>
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.color}`}>
                                                        {statusInfo.label}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-600">
                                                    {order.itemCount} {order.itemCount === 1 ? 'producto' : 'productos'}
                                                </p>
                                                <p className="text-sm text-gray-500 mt-1">
                                                    {new Date(order.createdAt).toLocaleDateString('es-MX', {
                                                        day: 'numeric',
                                                        month: 'long',
                                                        year: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-lg font-semibold text-gray-900">
                                                    ${Number(order.total).toFixed(2)}
                                                </p>
                                                <span className="text-blue-600 text-sm">Ver detalles →</span>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Paginación */}
                        {pagination && pagination.totalPages > 1 && (
                            <div className="flex justify-center gap-2 mt-6">
                                <button
                                    onClick={() => setCurrentPage(p => p - 1)}
                                    disabled={!pagination.hasPrev}
                                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                                >
                                    Anterior
                                </button>
                                <span className="px-4 py-2 text-gray-600">
                                    Página {pagination.page} de {pagination.totalPages}
                                </span>
                                <button
                                    onClick={() => setCurrentPage(p => p + 1)}
                                    disabled={!pagination.hasNext}
                                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                                >
                                    Siguiente
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
