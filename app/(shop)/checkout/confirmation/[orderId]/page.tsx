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

    const statusLabels: Record<string, string> = {
        pending: 'Pendiente',
        confirmed: 'Confirmado',
        processing: 'En proceso',
        shipped: 'Enviado',
        delivered: 'Entregado',
        cancelled: 'Cancelado'
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-2xl mx-auto px-6 py-4">
                    <Link href="/products" className="text-blue-600 hover:underline text-sm">
                        ← Volver al catálogo
                    </Link>
                </div>
            </div>

            <div className="max-w-2xl mx-auto p-6">
                {/* Confirmación */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center mb-6">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                        ¡Pedido confirmado!
                    </h1>
                    <p className="text-gray-600 mb-4">
                        Tu pedido ha sido recibido y está siendo procesado.
                    </p>
                    <p className="text-sm text-gray-500">
                        Número de pedido: <span className="font-mono font-medium">{order.id.slice(0, 8)}</span>
                    </p>
                </div>

                {/* Detalles del pedido */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">
                        Detalles del pedido
                    </h2>

                    <div className="space-y-4 mb-6">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Estado</span>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                {statusLabels[order.status] || order.status}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Fecha</span>
                            <span className="text-gray-900">
                                {new Date(order.createdAt).toLocaleDateString('es-MX', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </span>
                        </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                        <h3 className="text-sm font-medium text-gray-900 mb-3">Productos</h3>
                        <div className="space-y-3">
                            {order.items.map((item) => (
                                <div key={item.id} className="flex justify-between text-sm">
                                    <div>
                                        <span className="text-gray-900">{item.productName}</span>
                                        {item.productSku && (
                                            <span className="text-gray-500 text-xs ml-2 font-mono">
                                                {item.productSku}
                                            </span>
                                        )}
                                        <span className="text-gray-500 ml-2">x{item.quantity}</span>
                                    </div>
                                    <span className="font-medium text-gray-900">
                                        ${(Number(item.price) * item.quantity).toFixed(2)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4 mt-4">
                        <div className="flex justify-between text-lg font-semibold">
                            <span>Total</span>
                            <span>${Number(order.total).toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* Datos de envío */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">
                        Datos de envío
                    </h2>
                    <div className="space-y-2 text-sm">
                        <p className="text-gray-900 font-medium">{order.shippingName}</p>
                        <p className="text-gray-600 whitespace-pre-line">{order.shippingAddress}</p>
                        {order.shippingPhone && (
                            <p className="text-gray-600">{order.shippingPhone}</p>
                        )}
                        {order.notes && (
                            <p className="text-gray-500 italic mt-2">{order.notes}</p>
                        )}
                    </div>
                </div>

                {/* Acciones */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <Link
                        href="/orders"
                        className="flex-1 py-3 px-4 bg-white border border-gray-300 text-gray-700 text-center rounded-lg hover:bg-gray-50 transition-colors font-medium"
                    >
                        Ver mis pedidos
                    </Link>
                    <Link
                        href="/products"
                        className="flex-1 py-3 px-4 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                        Seguir comprando
                    </Link>
                </div>
            </div>
        </div>
    );
}
