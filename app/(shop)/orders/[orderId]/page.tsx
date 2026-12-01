import { sql } from '@/lib/db';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';

interface OrderItem {
    id: string;
    productName: string;
    productSku: string | null;
    quantity: number;
    price: number;
}

interface Order {
    id: string;
    status: string;
    total: number;
    subtotal: number;
    shippingName: string;
    shippingAddress: string;
    shippingPhone: string | null;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    items: OrderItem[];
}

const statusConfig: Record<string, { label: string; badge: string; step: number }> = {
    pending: { label: 'Pendiente', badge: 'bg-amber-100 text-amber-700', step: 1 },
    confirmed: { label: 'Confirmado', badge: 'bg-blue-100 text-blue-700', step: 1 },
    processing: { label: 'Preparando', badge: 'bg-purple-100 text-purple-700', step: 2 },
    shipped: { label: 'En camino', badge: 'bg-sky-100 text-sky-700', step: 3 },
    delivered: { label: 'Entregado', badge: 'bg-green-100 text-green-700', step: 4 },
    cancelled: { label: 'Cancelado', badge: 'bg-red-100 text-red-700', step: 0 }
};

function formatOrderNumber(id: string): string {
    return `#ORD-${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}

function getEstimatedDelivery(createdAt: Date): { date: string; range: string } {
    const delivery = new Date(createdAt);
    delivery.setDate(delivery.getDate() + 4);
    return {
        date: delivery.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' }),
        range: '10:00 AM - 2:00 PM'
    };
}

async function getOrder(orderId: string, userId: string): Promise<Order | null> {
    const orders = await sql`
        SELECT
            id, status, total, subtotal,
            "shippingName", "shippingAddress", "shippingPhone", notes,
            "createdAt", "updatedAt"
        FROM public."ShopOrder"
        WHERE id = ${orderId} AND "userId" = ${userId}
        LIMIT 1
    `;

    if (orders.length === 0) return null;

    const items = await sql`
        SELECT id, "productName", "productSku", quantity, price
        FROM public."ShopOrderItem"
        WHERE "orderId" = ${orderId}
    `;

    return {
        ...orders[0],
        items
    } as Order;
}

export default async function OrderDetailPage({
    params
}: {
    params: Promise<{ orderId: string }>
}) {
    const session = await auth();

    if (!session?.user?.id) {
        redirect('/login');
    }

    const { orderId } = await params;
    const order = await getOrder(orderId, session.user.id);

    if (!order) {
        redirect('/orders');
    }

    const config = statusConfig[order.status] || { label: order.status, badge: 'bg-gray-100 text-gray-700', step: 1 };
    const orderDate = new Date(order.createdAt);
    const estimated = getEstimatedDelivery(order.createdAt);
    const currentStep = config.step;

    const steps = [
        { label: 'Confirmado', date: orderDate.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) },
        { label: 'Preparando', date: currentStep >= 2 ? orderDate.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : '' },
        { label: 'En camino', date: currentStep >= 3 ? 'Hoy' : '' },
        { label: 'Entregado', date: currentStep >= 4 ? estimated.date : estimated.date }
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200">
                <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <Link href="/" className="text-2xl font-bold text-gray-900">inventapp</Link>
                        <nav className="flex items-center gap-1 text-sm">
                            <Link href="/orders" className="text-gray-500 hover:text-gray-700">Mis Pedidos</Link>
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                            <span className="font-medium text-gray-900">{formatOrderNumber(order.id)}</span>
                        </nav>
                    </div>
                    <Link
                        href="/orders"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Volver a pedidos
                    </Link>
                </div>
            </header>

            <div className="max-w-5xl mx-auto px-6 py-10">

                {/* Order Header */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-2xl font-bold text-gray-900">Pedido {formatOrderNumber(order.id)}</h1>
                            <span className={`inline-flex items-center px-3.5 py-1 text-sm font-semibold rounded-full ${config.badge}`}>
                                {config.label}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500">
                            Realizado el {orderDate.toLocaleDateString('es-MX', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                            })} a las {orderDate.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button className="flex items-center gap-2 px-5 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z" />
                            </svg>
                            Imprimir
                        </button>
                        {currentStep === 3 && (
                            <button className="flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <rect x="1" y="3" width="15" height="13" rx="2" ry="2" strokeWidth={2} />
                                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" strokeWidth={2} />
                                    <circle cx="5.5" cy="18.5" r="2.5" strokeWidth={2} />
                                    <circle cx="18.5" cy="18.5" r="2.5" strokeWidth={2} />
                                </svg>
                                Rastrear envío
                            </button>
                        )}
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-6">

                    {/* Main Column */}
                    <div className="flex-1 min-w-0">

                        {/* Tracking Progress */}
                        {order.status !== 'cancelled' && (
                            <div className="bg-white rounded-2xl border border-gray-200 p-7 mb-6">
                                <h2 className="text-base font-semibold text-gray-900 mb-6">Seguimiento del pedido</h2>

                                <div className="flex justify-between items-start relative">
                                    {/* Progress Line */}
                                    <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-200 -z-0"></div>
                                    <div
                                        className="absolute top-5 left-5 h-0.5 bg-green-500 -z-0"
                                        style={{ width: `${Math.max(0, (currentStep - 1) / 3 * 100)}%` }}
                                    ></div>

                                    {steps.map((step, idx) => {
                                        const stepNum = idx + 1;
                                        const isComplete = currentStep > stepNum;
                                        const isCurrent = currentStep === stepNum;
                                        const isPending = currentStep < stepNum;

                                        return (
                                            <div key={idx} className="flex flex-col items-center gap-2.5 z-10">
                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                    isComplete ? 'bg-green-500' :
                                                    isCurrent ? 'bg-blue-500 ring-4 ring-blue-100' :
                                                    'bg-gray-100'
                                                }`}>
                                                    {isComplete ? (
                                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    ) : isCurrent ? (
                                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            {stepNum === 3 ? (
                                                                <>
                                                                    <rect x="1" y="3" width="15" height="13" rx="2" ry="2" strokeWidth={1.5} />
                                                                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" strokeWidth={1.5} />
                                                                    <circle cx="5.5" cy="18.5" r="2.5" strokeWidth={1.5} />
                                                                    <circle cx="18.5" cy="18.5" r="2.5" strokeWidth={1.5} />
                                                                </>
                                                            ) : (
                                                                <circle cx="12" cy="12" r="4" fill="currentColor" />
                                                            )}
                                                        </svg>
                                                    ) : (
                                                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                                        </svg>
                                                    )}
                                                </div>
                                                <div className="text-center">
                                                    <div className={`text-sm font-semibold ${
                                                        isComplete || isCurrent ? 'text-gray-900' : 'text-gray-400'
                                                    }`}>{step.label}</div>
                                                    <div className={`text-xs ${
                                                        isComplete || isCurrent ? 'text-gray-500' : 'text-gray-300'
                                                    }`}>{step.date || 'Pendiente'}</div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {currentStep < 4 && (
                                    <div className="mt-6 p-4 bg-blue-50 rounded-xl flex items-center gap-3">
                                        <svg className="w-5 h-5 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <circle cx="12" cy="12" r="10" strokeWidth={2} />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2" />
                                        </svg>
                                        <span className="text-sm text-blue-800">
                                            Entrega estimada: <strong>{estimated.date}</strong> entre las {estimated.range}
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Products */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-7 mb-6">
                            <h2 className="text-base font-semibold text-gray-900 mb-5">Productos ({order.items.length})</h2>

                            <div className="flex flex-col gap-4">
                                {order.items.map((item) => (
                                    <div key={item.id} className="flex gap-4 p-4 bg-gray-50 rounded-xl">
                                        <div className="w-20 h-20 bg-gray-200 rounded-lg flex-shrink-0 flex items-center justify-center">
                                            <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={1.5} />
                                            </svg>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium text-gray-900">{item.productName}</div>
                                            {item.productSku && (
                                                <div className="text-xs text-gray-500 mt-1">SKU: {item.productSku}</div>
                                            )}
                                            <div className="flex gap-4 mt-2 text-sm text-gray-500">
                                                <span>Cantidad: <strong className="text-gray-900">{item.quantity}</strong></span>
                                                <span>Precio: <strong className="text-gray-900">${Number(item.price).toFixed(2)}</strong></span>
                                            </div>
                                        </div>
                                        <div className="text-base font-semibold text-gray-900">
                                            ${(Number(item.price) * item.quantity).toFixed(2)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Shipping Info */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="bg-white rounded-2xl border border-gray-200 p-6">
                                <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    Dirección de envío
                                </h3>
                                <div className="text-sm text-gray-600 leading-relaxed">
                                    <strong className="text-gray-900">{order.shippingName}</strong><br />
                                    {order.shippingAddress.split(',').map((line, i) => (
                                        <span key={i}>{line.trim()}<br /></span>
                                    ))}
                                    {order.shippingPhone && (
                                        <span className="text-gray-500">Tel: {order.shippingPhone}</span>
                                    )}
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl border border-gray-200 p-6">
                                <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <rect x="1" y="3" width="15" height="13" rx="2" ry="2" strokeWidth={2} />
                                        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" strokeWidth={2} />
                                        <circle cx="5.5" cy="18.5" r="2.5" strokeWidth={2} />
                                        <circle cx="18.5" cy="18.5" r="2.5" strokeWidth={2} />
                                    </svg>
                                    Método de envío
                                </h3>
                                <div className="text-sm text-gray-600 leading-relaxed">
                                    <strong className="text-gray-900">Envío estándar</strong><br />
                                    3-5 días hábiles<br />
                                    <span className="text-green-600 font-medium">Gratis</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="w-full lg:w-80 flex-shrink-0">
                        <div className="bg-white rounded-2xl border border-gray-200 p-6 lg:sticky lg:top-6">
                            <h2 className="text-base font-semibold text-gray-900 mb-5">Resumen de pago</h2>

                            <div className="flex flex-col gap-3 pb-4 border-b border-gray-200">
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-500">Subtotal ({order.items.length} productos)</span>
                                    <span className="text-sm font-medium text-gray-900">${Number(order.subtotal).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-500">Envío</span>
                                    <span className="text-sm font-medium text-green-600">Gratis</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-500">IVA incluido</span>
                                    <span className="text-sm font-medium text-gray-900">${(Number(order.total) * 0.16).toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="flex justify-between py-4 border-b border-gray-200">
                                <span className="text-base font-semibold text-gray-900">Total pagado</span>
                                <span className="text-xl font-bold text-gray-900">${Number(order.total).toFixed(2)}</span>
                            </div>

                            <div className="mt-5 flex flex-col gap-3">
                                <Link
                                    href="#"
                                    className="flex items-center justify-center gap-2 py-3.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    Descargar factura
                                </Link>
                                <Link
                                    href="#"
                                    className="flex items-center justify-center gap-2 py-3.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <circle cx="12" cy="12" r="10" strokeWidth={2} />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01" />
                                    </svg>
                                    ¿Necesitas ayuda?
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
