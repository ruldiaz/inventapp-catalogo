import { sql } from '@/lib/db';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
    try {
        // Categorías con conteo
        const categories = await sql`
            SELECT category as name, COUNT(*)::int as count
            FROM public."Product"
            WHERE "includeInCatalog" = true AND category IS NOT NULL
            GROUP BY category
            ORDER BY count DESC
            LIMIT 4
        `;

        // Productos destacados (los más caros)
        const products = await sql`
            SELECT id::text, name, category, price, stock, sku
            FROM public."Product"
            WHERE "includeInCatalog" = true
            ORDER BY price DESC
            LIMIT 8
        `;

        // Totales
        const totals = await sql`
            SELECT
                COUNT(*)::int as "totalProducts",
                COUNT(DISTINCT category)::int as "totalCategories"
            FROM public."Product"
            WHERE "includeInCatalog" = true
        `;

        return NextResponse.json({
            success: true,
            data: {
                categories,
                products,
                totalProducts: totals[0].totalProducts,
                totalCategories: totals[0].totalCategories
            }
        });

    } catch (error) {
        console.error('Error en landing:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al cargar datos'
        }, { status: 500 });
    }
}
