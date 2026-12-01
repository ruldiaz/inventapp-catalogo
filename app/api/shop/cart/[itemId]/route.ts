import { sql } from '@/lib/db';
import { auth } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// PUT: Actualizar cantidad de un item
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ itemId: string }> }
) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({
                success: false,
                error: 'No autenticado'
            }, { status: 401 });
        }

        const { itemId } = await params;
        const body = await request.json();
        const { quantity } = body;

        if (!quantity || quantity < 1) {
            return NextResponse.json({
                success: false,
                error: 'Cantidad debe ser mayor a 0'
            }, { status: 400 });
        }

        // Verificar que el item pertenece al usuario
        const item = await sql`
            SELECT ci.id, ci."productId", c."userId"
            FROM public."ShopCartItem" ci
            JOIN public."ShopCart" c ON ci."cartId" = c.id
            WHERE ci.id = ${itemId}
            LIMIT 1
        `;

        if (item.length === 0 || item[0].userId !== session.user.id) {
            return NextResponse.json({
                success: false,
                error: 'Item no encontrado'
            }, { status: 404 });
        }

        // Verificar stock disponible
        const product = await sql`
            SELECT stock FROM public."Product"
            WHERE id::text = ${item[0].productId}
            LIMIT 1
        `;

        if (product.length === 0 || product[0].stock < quantity) {
            return NextResponse.json({
                success: false,
                error: 'Stock insuficiente'
            }, { status: 400 });
        }

        // Actualizar cantidad
        const updated = await sql`
            UPDATE public."ShopCartItem"
            SET quantity = ${quantity}, "updatedAt" = NOW()
            WHERE id = ${itemId}
            RETURNING id, "cartId", "productId", quantity, "priceSnapshot"
        `;

        return NextResponse.json({
            success: true,
            data: updated[0]
        });

    } catch (error) {
        console.error('Error al actualizar item:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al actualizar item'
        }, { status: 500 });
    }
}

// DELETE: Eliminar item del carrito
export async function DELETE(
    _request: NextRequest,
    { params }: { params: Promise<{ itemId: string }> }
) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({
                success: false,
                error: 'No autenticado'
            }, { status: 401 });
        }

        const { itemId } = await params;

        // Verificar que el item pertenece al usuario
        const item = await sql`
            SELECT ci.id, c."userId"
            FROM public."ShopCartItem" ci
            JOIN public."ShopCart" c ON ci."cartId" = c.id
            WHERE ci.id = ${itemId}
            LIMIT 1
        `;

        if (item.length === 0 || item[0].userId !== session.user.id) {
            return NextResponse.json({
                success: false,
                error: 'Item no encontrado'
            }, { status: 404 });
        }

        // Eliminar item
        await sql`
            DELETE FROM public."ShopCartItem"
            WHERE id = ${itemId}
        `;

        return NextResponse.json({
            success: true,
            data: { deleted: itemId }
        });

    } catch (error) {
        console.error('Error al eliminar item:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al eliminar item'
        }, { status: 500 });
    }
}
