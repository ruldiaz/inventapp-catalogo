import { sql } from '@/lib/db';
import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// DELETE: Vaciar carrito
export async function DELETE() {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({
                success: false,
                error: 'No autenticado'
            }, { status: 401 });
        }

        // Obtener carrito del usuario
        const cart = await sql`
            SELECT id FROM public."ShopCart"
            WHERE "userId" = ${session.user.id}
            LIMIT 1
        `;

        if (cart.length === 0) {
            return NextResponse.json({
                success: true,
                data: { cleared: true }
            });
        }

        // Eliminar todos los items
        await sql`
            DELETE FROM public."ShopCartItem"
            WHERE "cartId" = ${cart[0].id}
        `;

        return NextResponse.json({
            success: true,
            data: { cleared: true }
        });

    } catch (error) {
        console.error('Error al vaciar carrito:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al vaciar carrito'
        }, { status: 500 });
    }
}
