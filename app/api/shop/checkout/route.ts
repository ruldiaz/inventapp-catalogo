import { sql } from '@/lib/db';
import { auth } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// POST: Crear pedido desde el carrito
export async function POST(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({
                success: false,
                error: 'No autenticado'
            }, { status: 401 });
        }

        const body = await request.json();
        const { shippingName, shippingAddress, shippingPhone, notes } = body;

        // Validaciones
        if (!shippingName || !shippingAddress) {
            return NextResponse.json({
                success: false,
                error: 'Nombre y dirección de envío son requeridos'
            }, { status: 400 });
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
                error: 'Carrito no encontrado'
            }, { status: 404 });
        }

        const cartId = cart[0].id;

        // Obtener items del carrito con datos del producto
        const cartItems = await sql`
            SELECT
                ci.id,
                ci."productId",
                ci.quantity,
                ci."priceSnapshot",
                p.name as "productName",
                p.sku as "productSku",
                p.stock as "productStock",
                p.price as "currentPrice"
            FROM public."ShopCartItem" ci
            JOIN public."Product" p ON ci."productId" = p.id::text
            WHERE ci."cartId" = ${cartId}
        `;

        if (cartItems.length === 0) {
            return NextResponse.json({
                success: false,
                error: 'El carrito está vacío'
            }, { status: 400 });
        }

        // Verificar stock de cada producto
        const stockErrors: string[] = [];
        for (const item of cartItems) {
            if (item.productStock < item.quantity) {
                stockErrors.push(
                    `${item.productName}: solo hay ${item.productStock} disponibles`
                );
            }
        }

        if (stockErrors.length > 0) {
            return NextResponse.json({
                success: false,
                error: 'Stock insuficiente',
                details: stockErrors
            }, { status: 400 });
        }

        // Calcular totales
        const subtotal = cartItems.reduce((sum, item) =>
            sum + (Number(item.priceSnapshot) * item.quantity), 0
        );
        const total = subtotal; // Por ahora sin impuestos/envío

        // Crear el pedido
        const order = await sql`
            INSERT INTO public."ShopOrder" (
                "userId", status, total, subtotal,
                "shippingAddress", "shippingName", "shippingPhone", notes
            )
            VALUES (
                ${session.user.id}, 'pending', ${total}, ${subtotal},
                ${shippingAddress}, ${shippingName}, ${shippingPhone || null}, ${notes || null}
            )
            RETURNING id, status, total, "createdAt"
        `;

        const orderId = order[0].id;

        // Crear items del pedido
        for (const item of cartItems) {
            await sql`
                INSERT INTO public."ShopOrderItem" (
                    "orderId", "productId", "productSku", "productName", quantity, price
                )
                VALUES (
                    ${orderId}, ${item.productId}, ${item.productSku},
                    ${item.productName}, ${item.quantity}, ${Number(item.priceSnapshot)}
                )
            `;
        }

        // Vaciar el carrito
        await sql`
            DELETE FROM public."ShopCartItem"
            WHERE "cartId" = ${cartId}
        `;

        return NextResponse.json({
            success: true,
            data: {
                orderId,
                status: order[0].status,
                total: order[0].total,
                createdAt: order[0].createdAt,
                itemCount: cartItems.length
            }
        }, { status: 201 });

    } catch (error) {
        console.error('Error en checkout:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al procesar el pedido'
        }, { status: 500 });
    }
}
