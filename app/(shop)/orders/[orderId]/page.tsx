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

const statusLabels: Record<string, { label: string; color: string }> = {
    pending: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
    confirmed: { label: 'Confirmado', color: 'bg-blue-100 text-blue-800' },
    processing: { label: 'En proceso', color: 'bg-purple-100 text-purple-800' },
    shipped: { label: 'Enviado', color: 'bg-indigo-100 text-indigo-800' },
    delivered: { label: 'Entregado', color: 'bg-green-100 text-green-800' },
    cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800' }
};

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

    const statusInfo = statusLabels[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-800' };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-2xl mx-auto px-6 py-4">
                    <Link href="/orders" className="text-blue-600 hover:underline text-sm">
                        ← Volver a mis pedidos
                    </Link>
                    <div className="flex items-center gap-3 mt-2">
                        <h1 className="text-2xl font-bold text-gray-900">
                            Pedido #{order.id.slice(0, 8)}
                        </h1>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.color}`}>
                            {statusInfo.label}
                        </span>
                    </div>
                </div>
            </div>

            <div className="max-w-2xl mx-auto p-6">
                {/* Info del pedido */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="text-gray-500">Fecha del pedido</span>
                            <p className="text-gray-900 font-medium">
                                {new Date(order.createdAt).toLocaleDateString('es-MX', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        </div>
                        <div>
                            <span className="text-gray-500">Última actualización</span>
                            <p className="text-gray-900 font-medium">
                                {new Date(order.updatedAt).toLocaleDateString('es-MX', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric'
                                })}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Productos */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Productos</h2>
                    <div className="space-y-4">
                        {order.items.map((item) => (
                            <div key={item.id} className="flex justify-between items-start py-3 border-b border-gray-100 last:border-0">
                                <div>
                                    <p className="font-medium text-gray-900">{item.productName}</p>
                                    {item.productSku && (
                                        <p className="text-xs text-gray-500 font-mono">{item.productSku}</p>
                                    )}
                                    <p className="text-sm text-gray-600 mt-1">
                                        ${Number(item.price).toFixed(2)} x {item.quantity}
                                    </p>
                                </div>
                                <p className="font-semibold text-gray-900">
                                    ${(Number(item.price) * item.quantity).toFixed(2)}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="border-t border-gray-200 pt-4 mt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Subtotal</span>
                            <span className="text-gray-900">${Number(order.subtotal).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-lg font-semibold pt-2 border-t border-gray-200">
                            <span>Total</span>
                            <span>${Number(order.total).toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* Datos de envío */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Datos de envío</h2>
                    <div className="space-y-2 text-sm">
                        <p className="font-medium text-gray-900">{order.shippingName}</p>
                        <p className="text-gray-600 whitespace-pre-line">{order.shippingAddress}</p>
                        {order.shippingPhone && (
                            <p className="text-gray-600">{order.shippingPhone}</p>
                        )}
                        {order.notes && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                                <span className="text-gray-500">Notas:</span>
                                <p className="text-gray-700 italic">{order.notes}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
