import { sql } from '@/lib/db';
import { auth } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// GET: Listar pedidos del usuario
export async function GET(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({
                success: false,
                error: 'No autenticado'
            }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
        const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10')));
        const status = searchParams.get('status');
        const offset = (page - 1) * limit;

        // Contar total
        let countQuery;
        if (status) {
            countQuery = await sql`
                SELECT COUNT(*) as total
                FROM public."ShopOrder"
                WHERE "userId" = ${session.user.id}
                AND status = ${status}
            `;
        } else {
            countQuery = await sql`
                SELECT COUNT(*) as total
                FROM public."ShopOrder"
                WHERE "userId" = ${session.user.id}
            `;
        }

        const total = parseInt(countQuery[0].total);
        const totalPages = Math.ceil(total / limit);

        // Obtener pedidos
        let orders;
        if (status) {
            orders = await sql`
                SELECT
                    o.id, o.status, o.total, o."createdAt", o."shippingName",
                    (SELECT COUNT(*) FROM public."ShopOrderItem" WHERE "orderId" = o.id) as "itemCount"
                FROM public."ShopOrder" o
                WHERE o."userId" = ${session.user.id}
                AND o.status = ${status}
                ORDER BY o."createdAt" DESC
                LIMIT ${limit} OFFSET ${offset}
            `;
        } else {
            orders = await sql`
                SELECT
                    o.id, o.status, o.total, o."createdAt", o."shippingName",
                    (SELECT COUNT(*) FROM public."ShopOrderItem" WHERE "orderId" = o.id) as "itemCount"
                FROM public."ShopOrder" o
                WHERE o."userId" = ${session.user.id}
                ORDER BY o."createdAt" DESC
                LIMIT ${limit} OFFSET ${offset}
            `;
        }

        // Obtener primeros 2 items de cada pedido
        const orderIds = orders.map((o) => o.id as string);
        let itemsMap: Record<string, { productName: string; quantity: number }[]> = {};

        if (orderIds.length > 0) {
            const items = await sql`
                SELECT "orderId", "productName", quantity
                FROM (
                    SELECT "orderId", "productName", quantity,
                           ROW_NUMBER() OVER (PARTITION BY "orderId" ORDER BY id) as rn
                    FROM public."ShopOrderItem"
                    WHERE "orderId" = ANY(${orderIds})
                ) sub
                WHERE rn <= 2
            `;

            for (const item of items) {
                if (!itemsMap[item.orderId]) {
                    itemsMap[item.orderId] = [];
                }
                itemsMap[item.orderId].push({
                    productName: item.productName,
                    quantity: item.quantity
                });
            }
        }

        const ordersWithItems = orders.map((order) => ({
            ...order,
            items: itemsMap[order.id as string] || [],
            moreItems: Math.max(0, Number(order.itemCount) - 2)
        }));

        return NextResponse.json({
            success: true,
            data: ordersWithItems,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });

    } catch (error) {
        console.error('Error al obtener pedidos:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al obtener pedidos'
        }, { status: 500 });
    }
}
