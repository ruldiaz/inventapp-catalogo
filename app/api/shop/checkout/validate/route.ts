import { sql } from '@/lib/db';
import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// POST: Validar carrito antes de checkout
export async function POST() {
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
                success: false,
                error: 'Carrito no encontrado',
                valid: false
            }, { status: 404 });
        }

        const cartId = cart[0].id;

        // Obtener items con datos actuales del producto
        const cartItems = await sql`
            SELECT
                ci.id,
                ci."productId",
                ci.quantity,
                ci."priceSnapshot",
                p.name as "productName",
                p.stock as "productStock",
                p.price as "currentPrice"
            FROM public."ShopCartItem" ci
            JOIN public."Product" p ON ci."productId" = p.id::text
            WHERE ci."cartId" = ${cartId}
        `;

        if (cartItems.length === 0) {
            return NextResponse.json({
                success: false,
                error: 'El carrito está vacío',
                valid: false
            }, { status: 400 });
        }

        const issues: Array<{
            productId: string;
            productName: string;
            issue: 'out_of_stock' | 'low_stock' | 'price_changed';
            details: string;
        }> = [];

        for (const item of cartItems) {
            // Verificar stock
            if (item.productStock === 0) {
                issues.push({
                    productId: item.productId,
                    productName: item.productName,
                    issue: 'out_of_stock',
                    details: 'Producto agotado'
                });
            } else if (item.productStock < item.quantity) {
                issues.push({
                    productId: item.productId,
                    productName: item.productName,
                    issue: 'low_stock',
                    details: `Solo hay ${item.productStock} disponibles`
                });
            }

            // Verificar cambio de precio
            const snapshotPrice = Number(item.priceSnapshot);
            const currentPrice = Number(item.currentPrice);
            if (snapshotPrice !== currentPrice) {
                issues.push({
                    productId: item.productId,
                    productName: item.productName,
                    issue: 'price_changed',
                    details: `El precio cambió de $${snapshotPrice.toFixed(2)} a $${currentPrice.toFixed(2)}`
                });
            }
        }

        const subtotal = cartItems.reduce((sum, item) =>
            sum + (Number(item.priceSnapshot) * item.quantity), 0
        );

        return NextResponse.json({
            success: true,
            valid: issues.length === 0,
            data: {
                itemCount: cartItems.length,
                subtotal,
                issues
            }
        });

    } catch (error) {
        console.error('Error en validación:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al validar el carrito'
        }, { status: 500 });
    }
}
