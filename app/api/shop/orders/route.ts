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
                    o.id, o.status, o.total, o."createdAt",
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
                    o.id, o.status, o.total, o."createdAt",
                    (SELECT COUNT(*) FROM public."ShopOrderItem" WHERE "orderId" = o.id) as "itemCount"
                FROM public."ShopOrder" o
                WHERE o."userId" = ${session.user.id}
                ORDER BY o."createdAt" DESC
                LIMIT ${limit} OFFSET ${offset}
            `;
        }

        return NextResponse.json({
            success: true,
            data: orders,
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
