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
    items: OrderItem[];
}

async function getOrder(orderId: string, userId: string): Promise<Order | null> {
    const orders = await sql`
        SELECT
            id, status, total, subtotal,
            "shippingName", "shippingAddress", "shippingPhone", notes, "createdAt"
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

function getStatusStep(status: string): number {
    const steps: Record<string, number> = {
        pending: 1,
        confirmed: 1,
        processing: 2,
        shipped: 3,
        delivered: 4,
        cancelled: 0
    };
    return steps[status] ?? 1;
}

function formatOrderNumber(id: string): string {
    const shortId = id.replace(/-/g, '').slice(0, 8).toUpperCase();
    return `#ORD-${shortId}`;
}

function getEstimatedDelivery(createdAt: Date): string {
    const start = new Date(createdAt);
    const end = new Date(createdAt);
    start.setDate(start.getDate() + 3);
    end.setDate(end.getDate() + 5);

    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
    return `${start.toLocaleDateString('es-MX', options)} - ${end.toLocaleDateString('es-MX', options)}`;
}

export default async function OrderConfirmationPage({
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

    const currentStep = getStatusStep(order.status);
    const orderDate = new Date(order.createdAt);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header with Progress */}
            <header className="bg-white border-b border-gray-200">
                <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
                    <Link href="/" className="text-2xl font-bold text-gray-900">
                        inventapp
                    </Link>

                    {/* Completed Stepper */}
                    <div className="hidden sm:flex items-center gap-3">
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center">
                                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <span className="text-sm text-green-600 font-medium">Envío</span>
                        </div>
                        <div className="w-10 h-0.5 bg-green-500"></div>
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center">
                                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <span className="text-sm text-green-600 font-medium">Pago</span>
                        </div>
                        <div className="w-10 h-0.5 bg-green-500"></div>
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center">
                                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <span className="text-sm font-semibold text-gray-900">Confirmación</span>
                        </div>
                    </div>

                    <div className="w-24"></div>
                </div>
            </header>

            <div className="max-w-3xl mx-auto px-6 py-12">

                {/* Success Banner */}
                <div className="text-center mb-10">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-3">¡Pedido confirmado!</h1>
                    <p className="text-gray-500">Gracias por tu compra. Te enviamos un email con los detalles.</p>
                </div>

                {/* Order Info Card */}
                <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden mb-6">

                    {/* Order Header */}
                    <div className="px-8 py-6 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                        <div>
                            <div className="text-sm text-gray-500 mb-1">Número de pedido</div>
                            <div className="text-xl font-bold text-gray-900 font-mono">
                                {formatOrderNumber(order.id)}
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-sm text-gray-500 mb-1">Fecha</div>
                            <div className="text-base font-medium text-gray-900">
                                {orderDate.toLocaleDateString('es-MX', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric'
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Products */}
                    <div className="px-8 py-6 border-b border-gray-200">
                        <h3 className="text-base font-semibold text-gray-900 mb-5">Productos</h3>

                        <div className="flex flex-col gap-4">
                            {order.items.map((item) => (
                                <div key={item.id} className="flex gap-4 items-center">
                                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center">
                                        <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={1.5} />
                                        </svg>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-medium text-gray-900">{item.productName}</div>
                                        <div className="text-sm text-gray-500 mt-0.5">Cantidad: {item.quantity}</div>
                                    </div>
                                    <div className="text-sm font-semibold text-gray-900">
                                        ${(Number(item.price) * item.quantity).toFixed(2)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Shipping Info */}
                    <div className="px-8 py-6 border-b border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <div>
                            <h3 className="text-sm font-semibold text-gray-900 mb-3">Dirección de envío</h3>
                            <div className="text-sm text-gray-600 leading-relaxed">
                                {order.shippingName}<br />
                                {order.shippingAddress.split(',').map((line, i) => (
                                    <span key={i}>{line.trim()}<br /></span>
                                ))}
                                {order.shippingPhone && <span>{order.shippingPhone}</span>}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-gray-900 mb-3">Método de envío</h3>
                            <div className="text-sm text-gray-600 leading-relaxed">
                                Envío estándar<br />
                                <span className="text-gray-400">Entrega estimada: {getEstimatedDelivery(order.createdAt)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Payment Summary */}
                    <div className="px-8 py-6">
                        <div className="flex flex-col gap-3">
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-500">Subtotal</span>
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
                            <div className="border-t border-gray-200 mt-2 pt-4 flex justify-between">
                                <span className="text-lg font-semibold text-gray-900">Total pagado</span>
                                <span className="text-2xl font-bold text-gray-900">${Number(order.total).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Status Timeline */}
                <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-6">
                    <h3 className="text-base font-semibold text-gray-900 mb-6">Estado del pedido</h3>

                    <div className="flex flex-col">
                        {/* Step 1: Confirmed */}
                        <div className="flex gap-4">
                            <div className="flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                    currentStep >= 1 ? 'bg-green-500' : 'bg-gray-100'
                                }`}>
                                    {currentStep >= 1 ? (
                                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    ) : (
                                        <div className="w-2.5 h-2.5 bg-gray-300 rounded-full"></div>
                                    )}
                                </div>
                                <div className={`w-0.5 h-8 ${currentStep >= 2 ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                            </div>
                            <div className="pb-6">
                                <div className="text-sm font-semibold text-gray-900">Pedido confirmado</div>
                                <div className="text-sm text-gray-500 mt-0.5">
                                    {orderDate.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })} · {orderDate.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        </div>

                        {/* Step 2: Processing */}
                        <div className="flex gap-4">
                            <div className="flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                    currentStep >= 2 ? 'bg-green-500' : currentStep === 1 ? 'bg-amber-100 border-2 border-amber-500' : 'bg-gray-100'
                                }`}>
                                    {currentStep >= 2 ? (
                                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    ) : currentStep === 1 ? (
                                        <div className="w-2.5 h-2.5 bg-amber-500 rounded-full"></div>
                                    ) : (
                                        <div className="w-2.5 h-2.5 bg-gray-300 rounded-full"></div>
                                    )}
                                </div>
                                <div className={`w-0.5 h-8 ${currentStep >= 3 ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                            </div>
                            <div className="pb-6">
                                <div className={`text-sm font-semibold ${currentStep >= 2 ? 'text-gray-900' : currentStep === 1 ? 'text-gray-900' : 'text-gray-400'}`}>
                                    Preparando envío
                                </div>
                                <div className={`text-sm mt-0.5 ${currentStep >= 2 ? 'text-gray-500' : currentStep === 1 ? 'text-gray-500' : 'text-gray-300'}`}>
                                    {currentStep === 1 ? 'En proceso...' : currentStep >= 2 ? 'Completado' : 'Pendiente'}
                                </div>
                            </div>
                        </div>

                        {/* Step 3: Shipped */}
                        <div className="flex gap-4">
                            <div className="flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                    currentStep >= 3 ? 'bg-green-500' : 'bg-gray-100'
                                }`}>
                                    {currentStep >= 3 ? (
                                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    ) : (
                                        <div className="w-2.5 h-2.5 bg-gray-300 rounded-full"></div>
                                    )}
                                </div>
                                <div className={`w-0.5 h-8 ${currentStep >= 4 ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                            </div>
                            <div className="pb-6">
                                <div className={`text-sm font-medium ${currentStep >= 3 ? 'text-gray-900 font-semibold' : 'text-gray-400'}`}>
                                    En camino
                                </div>
                                <div className={`text-sm mt-0.5 ${currentStep >= 3 ? 'text-gray-500' : 'text-gray-300'}`}>
                                    {currentStep >= 3 ? 'Enviado' : 'Pendiente'}
                                </div>
                            </div>
                        </div>

                        {/* Step 4: Delivered */}
                        <div className="flex gap-4">
                            <div className="flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                    currentStep >= 4 ? 'bg-green-500' : 'bg-gray-100'
                                }`}>
                                    {currentStep >= 4 ? (
                                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    ) : (
                                        <div className="w-2.5 h-2.5 bg-gray-300 rounded-full"></div>
                                    )}
                                </div>
                            </div>
                            <div>
                                <div className={`text-sm font-medium ${currentStep >= 4 ? 'text-gray-900 font-semibold' : 'text-gray-400'}`}>
                                    Entregado
                                </div>
                                <div className={`text-sm mt-0.5 ${currentStep >= 4 ? 'text-gray-500' : 'text-gray-300'}`}>
                                    {currentStep >= 4 ? 'Completado' : 'Pendiente'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-4 justify-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 px-7 py-3.5 bg-blue-600 text-white text-base font-semibold rounded-xl hover:bg-blue-700 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        Volver al inicio
                    </Link>
                    <Link
                        href="/orders"
                        className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-gray-700 text-base font-semibold rounded-xl border border-gray-300 hover:bg-gray-50 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth={2} />
                            <line x1="16" y1="2" x2="16" y2="6" strokeWidth={2} />
                            <line x1="8" y1="2" x2="8" y2="6" strokeWidth={2} />
                            <line x1="3" y1="10" x2="21" y2="10" strokeWidth={2} />
                        </svg>
                        Ver mis pedidos
                    </Link>
                </div>
            </div>
        </div>
    );
}
