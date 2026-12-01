import { sql } from '@/lib/db';
import { auth } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// GET: Obtener carrito del usuario
export async function GET() {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({
                success: false,
                error: 'No autenticado'
            }, { status: 401 });
        }

        // Obtener o crear carrito
        let cart = await sql`
            SELECT id FROM public."ShopCart"
            WHERE "userId" = ${session.user.id}
            LIMIT 1
        `;

        if (cart.length === 0) {
            cart = await sql`
                INSERT INTO public."ShopCart" ("userId")
                VALUES (${session.user.id})
                RETURNING id
            `;
        }

        const cartId = cart[0].id;

        // Obtener items con datos del producto
        const items = await sql`
            SELECT
                ci.id,
                ci."cartId",
                ci."productId",
                ci.quantity,
                ci."priceSnapshot",
                p.name as "productName",
                p.sku as "productSku",
                p.image as "productImage",
                p.stock as "productStock",
                p.price as "currentPrice"
            FROM public."ShopCartItem" ci
            JOIN public."Product" p ON ci."productId" = p.id::text
            WHERE ci."cartId" = ${cartId}
            ORDER BY ci."createdAt" DESC
        `;

        const subtotal = items.reduce((sum, item) =>
            sum + (Number(item.priceSnapshot) * item.quantity), 0
        );

        return NextResponse.json({
            success: true,
            data: {
                cartId,
                items,
                itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
                subtotal
            }
        });

    } catch (error) {
        console.error('Error al obtener carrito:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al obtener carrito'
        }, { status: 500 });
    }
}

// POST: Agregar producto al carrito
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
        const { productId, quantity = 1 } = body;

        if (!productId) {
            return NextResponse.json({
                success: false,
                error: 'productId es requerido'
            }, { status: 400 });
        }

        // Verificar que el producto existe y tiene stock
        const product = await sql`
            SELECT id, name, price, stock
            FROM public."Product"
            WHERE id::text = ${productId}
            AND "includeInCatalog" = true
            LIMIT 1
        `;

        if (product.length === 0) {
            return NextResponse.json({
                success: false,
                error: 'Producto no encontrado'
            }, { status: 404 });
        }

        if (product[0].stock < quantity) {
            return NextResponse.json({
                success: false,
                error: 'Stock insuficiente'
            }, { status: 400 });
        }

        // Obtener o crear carrito
        let cart = await sql`
            SELECT id FROM public."ShopCart"
            WHERE "userId" = ${session.user.id}
            LIMIT 1
        `;

        if (cart.length === 0) {
            cart = await sql`
                INSERT INTO public."ShopCart" ("userId")
                VALUES (${session.user.id})
                RETURNING id
            `;
        }

        const cartId = cart[0].id;
        const price = Number(product[0].price);

        // Verificar si el producto ya está en el carrito
        const existingItem = await sql`
            SELECT id, quantity FROM public."ShopCartItem"
            WHERE "cartId" = ${cartId} AND "productId" = ${productId}
            LIMIT 1
        `;

        let cartItem;
        if (existingItem.length > 0) {
            // Actualizar cantidad
            const newQuantity = existingItem[0].quantity + quantity;

            if (product[0].stock < newQuantity) {
                return NextResponse.json({
                    success: false,
                    error: 'Stock insuficiente'
                }, { status: 400 });
            }

            cartItem = await sql`
                UPDATE public."ShopCartItem"
                SET quantity = ${newQuantity}, "updatedAt" = NOW()
                WHERE id = ${existingItem[0].id}
                RETURNING id, "cartId", "productId", quantity, "priceSnapshot"
            `;
        } else {
            // Crear nuevo item
            cartItem = await sql`
                INSERT INTO public."ShopCartItem" ("cartId", "productId", quantity, "priceSnapshot")
                VALUES (${cartId}, ${productId}, ${quantity}, ${price})
                RETURNING id, "cartId", "productId", quantity, "priceSnapshot"
            `;
        }

        return NextResponse.json({
            success: true,
            data: {
                ...cartItem[0],
                productName: product[0].name
            }
        }, { status: existingItem.length > 0 ? 200 : 201 });

    } catch (error) {
        console.error('Error al agregar al carrito:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al agregar al carrito'
        }, { status: 500 });
    }
}
