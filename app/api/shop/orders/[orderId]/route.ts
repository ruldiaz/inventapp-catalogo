import { sql } from '@/lib/db';
import { auth } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// GET: Obtener detalle de un pedido
export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ orderId: string }> }
) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({
                success: false,
                error: 'No autenticado'
            }, { status: 401 });
        }

        const { orderId } = await params;

        // Obtener pedido
        const orders = await sql`
            SELECT
                id, status, total, subtotal,
                "shippingName", "shippingAddress", "shippingPhone", notes,
                "createdAt", "updatedAt"
            FROM public."ShopOrder"
            WHERE id = ${orderId} AND "userId" = ${session.user.id}
            LIMIT 1
        `;

        if (orders.length === 0) {
            return NextResponse.json({
                success: false,
                error: 'Pedido no encontrado'
            }, { status: 404 });
        }

        // Obtener items
        const items = await sql`
            SELECT
                id, "productId", "productSku", "productName", quantity, price
            FROM public."ShopOrderItem"
            WHERE "orderId" = ${orderId}
        `;

        return NextResponse.json({
            success: true,
            data: {
                ...orders[0],
                items
            }
        });

    } catch (error) {
        console.error('Error al obtener pedido:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al obtener pedido'
        }, { status: 500 });
    }
}
