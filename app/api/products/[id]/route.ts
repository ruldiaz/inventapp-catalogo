import { sql } from '@/lib/db';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const products = await sql`
            SELECT
                id::text as id,
                name,
                sku,
                price,
                stock,
                category,
                brand,
                "includeInCatalog"
            FROM public."Product"
            WHERE id = ${parseInt(id)}
            AND "includeInCatalog" = true
            LIMIT 1
        `;

        if (products.length === 0) {
            return NextResponse.json({
                success: false,
                error: 'Producto no encontrado'
            }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            data: products[0]
        });

    } catch (error) {
        console.error('Error al obtener producto:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al obtener producto'
        }, { status: 500 });
    }
}
