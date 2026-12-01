'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface OrderItem {
    productName: string;
    quantity: number;
}

interface Order {
    id: string;
    status: string;
    total: number;
    createdAt: string;
    itemCount: number;
    items: OrderItem[];
    moreItems: number;
}

interface Pagination {
    page: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
}

type FilterStatus = 'all' | 'pending' | 'processing' | 'shipped' | 'delivered';

const statusConfig: Record<string, { label: string; badge: string; isTracking: boolean }> = {
    pending: { label: 'Pendiente', badge: 'bg-amber-100 text-amber-700', isTracking: false },
    confirmed: { label: 'Confirmado', badge: 'bg-blue-100 text-blue-700', isTracking: false },
    processing: { label: 'Preparando', badge: 'bg-purple-100 text-purple-700', isTracking: false },
    shipped: { label: 'En camino', badge: 'bg-sky-100 text-sky-700', isTracking: true },
    delivered: { label: 'Entregado', badge: 'bg-green-100 text-green-700', isTracking: false },
    cancelled: { label: 'Cancelado', badge: 'bg-red-100 text-red-700', isTracking: false }
};

function formatOrderNumber(id: string): string {
    return `#ORD-${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}

function getEstimatedDelivery(createdAt: string): string {
    const date = new Date(createdAt);
    date.setDate(date.getDate() + 4);
    return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
}

export default function OrdersPage() {
    const { status: authStatus } = useSession();
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [filter, setFilter] = useState<FilterStatus>('all');

    useEffect(() => {
        if (authStatus === 'unauthenticated') {
            router.push('/login?redirect=/orders');
        }
    }, [authStatus, router]);

    useEffect(() => {
        const fetchOrders = async () => {
            if (authStatus !== 'authenticated') return;

            setLoading(true);
            try {
                let url = `/api/shop/orders?page=${currentPage}&limit=10`;
                if (filter !== 'all') {
                    const statusMap: Record<FilterStatus, string> = {
                        all: '',
                        pending: 'pending',
                        processing: 'processing',
                        shipped: 'shipped',
                        delivered: 'delivered'
                    };
                    url += `&status=${statusMap[filter]}`;
                }
                const response = await fetch(url);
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
    }, [authStatus, currentPage, filter]);

    const handleFilterChange = (newFilter: FilterStatus) => {
        setFilter(newFilter);
        setCurrentPage(1);
    };

    if (authStatus === 'loading' || loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200">
                <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
                    <Link href="/" className="text-2xl font-bold text-gray-900">
                        inventapp
                    </Link>
                    <nav className="hidden sm:flex items-center gap-8">
                        <Link href="/products" className="text-sm text-gray-500 hover:text-gray-900">Productos</Link>
                        <span className="text-sm font-semibold text-gray-900">Mis Pedidos</span>
                        <Link href="/cart" className="text-sm text-gray-500 hover:text-gray-900">Carrito</Link>
                    </nav>
                    <div className="w-9 h-9 bg-gray-200 rounded-full"></div>
                </div>
            </header>

            <div className="max-w-4xl mx-auto px-6 py-10">

                {/* Page Header */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-1">Mis Pedidos</h1>
                        <p className="text-sm text-gray-500">Historial y seguimiento de tus compras</p>
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex gap-1 bg-gray-100 p-1 rounded-xl self-start">
                        <button
                            onClick={() => handleFilterChange('all')}
                            className={`px-5 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                                filter === 'all'
                                    ? 'bg-white text-gray-900 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            Todos
                        </button>
                        <button
                            onClick={() => handleFilterChange('shipped')}
                            className={`px-5 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                                filter === 'shipped'
                                    ? 'bg-white text-gray-900 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            En proceso
                        </button>
                        <button
                            onClick={() => handleFilterChange('delivered')}
                            className={`px-5 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                                filter === 'delivered'
                                    ? 'bg-white text-gray-900 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            Entregados
                        </button>
                    </div>
                </div>

                {orders.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                        <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">No tienes pedidos</h2>
                        <p className="text-gray-500 mb-6">Cuando realices un pedido, aparecerá aquí</p>
                        <Link
                            href="/products"
                            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700"
                        >
                            Ver productos
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Orders List */}
                        <div className="flex flex-col gap-4">
                            {orders.map((order) => {
                                const config = statusConfig[order.status] || { label: order.status, badge: 'bg-gray-100 text-gray-700', isTracking: false };
                                const orderDate = new Date(order.createdAt);

                                return (
                                    <div
                                        key={order.id}
                                        className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:border-gray-300 transition-colors"
                                    >
                                        {/* Order Header */}
                                        <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                                                <div>
                                                    <div className="text-xs text-gray-400 mb-0.5">Pedido</div>
                                                    <div className="text-sm font-semibold text-gray-900 font-mono">
                                                        {formatOrderNumber(order.id)}
                                                    </div>
                                                </div>
                                                <div className="hidden sm:block w-px h-8 bg-gray-200"></div>
                                                <div>
                                                    <div className="text-xs text-gray-400 mb-0.5">Fecha</div>
                                                    <div className="text-sm text-gray-700">
                                                        {orderDate.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    </div>
                                                </div>
                                                <div className="hidden sm:block w-px h-8 bg-gray-200"></div>
                                                <div>
                                                    <div className="text-xs text-gray-400 mb-0.5">Total</div>
                                                    <div className="text-sm font-semibold text-gray-900">
                                                        ${Number(order.total).toFixed(2)}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <span className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full ${config.badge}`}>
                                                    {config.label}
                                                </span>
                                                <Link
                                                    href={`/orders/${order.id}`}
                                                    className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                                                >
                                                    Ver detalle
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                    </svg>
                                                </Link>
                                            </div>
                                        </div>

                                        {/* Order Items Preview */}
                                        <div className="px-6 py-4 flex flex-wrap gap-4">
                                            {order.items.map((item, idx) => (
                                                <div key={idx} className="flex gap-3 items-center pr-6 border-r border-gray-100 last:border-r-0 last:pr-0">
                                                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center">
                                                        <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={1.5} />
                                                        </svg>
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900 max-w-[180px] truncate">
                                                            {item.productName}
                                                        </div>
                                                        <div className="text-xs text-gray-500">Cant: {item.quantity}</div>
                                                    </div>
                                                </div>
                                            ))}
                                            {order.moreItems > 0 && (
                                                <div className="flex items-center pl-2">
                                                    <span className="text-sm text-gray-500">+{order.moreItems} más</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Tracking Footer */}
                                        {config.isTracking && (
                                            <div className="px-6 py-3.5 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                                                <div className="flex items-center gap-3">
                                                    <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <rect x="1" y="3" width="15" height="13" rx="2" ry="2" strokeWidth={1.5} />
                                                        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" strokeWidth={1.5} />
                                                        <circle cx="5.5" cy="18.5" r="2.5" strokeWidth={1.5} />
                                                        <circle cx="18.5" cy="18.5" r="2.5" strokeWidth={1.5} />
                                                    </svg>
                                                    <span className="text-sm text-gray-600">
                                                        Tu pedido está en camino - Llega el {getEstimatedDelivery(order.createdAt)}
                                                    </span>
                                                </div>
                                                <Link href={`/orders/${order.id}`} className="text-sm font-medium text-blue-600 hover:text-blue-700">
                                                    Rastrear envío
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Pagination */}
                        {pagination && pagination.totalPages > 1 && (
                            <div className="mt-8 flex justify-center gap-2">
                                <button
                                    onClick={() => setCurrentPage(p => p - 1)}
                                    disabled={!pagination.hasPrev}
                                    className="w-10 h-10 flex items-center justify-center bg-white border border-gray-300 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                                >
                                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>
                                </button>

                                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                                    const pageNum = i + 1;
                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => setCurrentPage(pageNum)}
                                            className={`w-10 h-10 text-sm font-semibold rounded-xl transition-colors ${
                                                currentPage === pageNum
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                                            }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}

                                <button
                                    onClick={() => setCurrentPage(p => p + 1)}
                                    disabled={!pagination.hasNext}
                                    className="w-10 h-10 flex items-center justify-center bg-white border border-gray-300 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                                >
                                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
