import { sql } from '@/lib/db';
import { PAGINATION, SEARCH } from '@/lib/constants';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;

        // Validación de parámetros
        const page = Math.max(1, parseInt(searchParams.get('page') || '1') || 1);
        const limit = Math.min(
            PAGINATION.MAX_LIMIT,
            Math.max(1, parseInt(searchParams.get('limit') || String(PAGINATION.DEFAULT_LIMIT)) || PAGINATION.DEFAULT_LIMIT)
        );
        const search = (searchParams.get('search') || '').slice(0, SEARCH.MAX_QUERY_LENGTH);
        const category = searchParams.get('category') || '';
        const offset = (page - 1) * limit;

        let products;
        let totalResult;

        const hasSearch = search.trim().length > 0;
        const hasCategory = category.trim().length > 0;

        if (hasSearch && hasCategory) {
            const searchTerm = `%${search.trim()}%`;

            products = await sql`
                SELECT
                    id, sku, name, price, stock, category, brand, image, description
                FROM public."Product"
                WHERE "includeInCatalog" = true
                    AND (name ILIKE ${searchTerm} OR sku ILIKE ${searchTerm})
                    AND category = ${category.trim()}
                ORDER BY name
                LIMIT ${limit}
                OFFSET ${offset}
            `;

            totalResult = await sql`
                SELECT COUNT(*) as total
                FROM public."Product"
                WHERE "includeInCatalog" = true
                    AND (name ILIKE ${searchTerm} OR sku ILIKE ${searchTerm})
                    AND category = ${category.trim()}
            `;
        } else if (hasSearch) {
            const searchTerm = `%${search.trim()}%`;

            products = await sql`
                SELECT
                    id, sku, name, price, stock, category, brand, image, description
                FROM public."Product"
                WHERE "includeInCatalog" = true
                    AND (name ILIKE ${searchTerm} OR sku ILIKE ${searchTerm})
                ORDER BY name
                LIMIT ${limit}
                OFFSET ${offset}
            `;

            totalResult = await sql`
                SELECT COUNT(*) as total
                FROM public."Product"
                WHERE "includeInCatalog" = true
                    AND (name ILIKE ${searchTerm} OR sku ILIKE ${searchTerm})
            `;
        } else if (hasCategory) {
            products = await sql`
                SELECT
                    id, sku, name, price, stock, category, brand, image, description
                FROM public."Product"
                WHERE "includeInCatalog" = true
                    AND category = ${category.trim()}
                ORDER BY name
                LIMIT ${limit}
                OFFSET ${offset}
            `;

            totalResult = await sql`
                SELECT COUNT(*) as total
                FROM public."Product"
                WHERE "includeInCatalog" = true
                    AND category = ${category.trim()}
            `;
        } else {
            products = await sql`
                SELECT
                    id, sku, name, price, stock, category, brand, image, description
                FROM public."Product"
                WHERE "includeInCatalog" = true
                ORDER BY name
                LIMIT ${limit}
                OFFSET ${offset}
            `;

            totalResult = await sql`
                SELECT COUNT(*) as total
                FROM public."Product"
                WHERE "includeInCatalog" = true
            `;
        }

        const total = Number(totalResult[0]?.total || 0);
        const totalPages = Math.ceil(total / limit);

        return NextResponse.json({
            success: true,
            data: products,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        }, {
            headers: {
                'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
            }
        });

    } catch (error) {
        console.error('Error al obtener productos:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al obtener productos'
        }, { status: 500 });
    }
}
