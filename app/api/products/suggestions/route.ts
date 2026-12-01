import { sql } from '@/lib/db';
import { SEARCH } from '@/lib/constants';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const query = (searchParams.get('q') || '').slice(0, SEARCH.MAX_QUERY_LENGTH);
        const limit = Math.min(
            SEARCH.SUGGESTIONS_LIMIT,
            Math.max(1, parseInt(searchParams.get('limit') || String(SEARCH.SUGGESTIONS_LIMIT)) || SEARCH.SUGGESTIONS_LIMIT)
        );

        if (!query.trim() || query.trim().length < SEARCH.MIN_QUERY_LENGTH) {
            return NextResponse.json({
                success: true,
                data: []
            });
        }

        const searchTerm = `%${query.trim()}%`;

        const suggestions = await sql`
            SELECT
                id, sku, name, price, stock, image
            FROM public."Product"
            WHERE "includeInCatalog" = true
                AND (name ILIKE ${searchTerm} OR sku ILIKE ${searchTerm})
            ORDER BY
                CASE
                    WHEN name ILIKE ${`${query.trim()}%`} THEN 1
                    WHEN name ILIKE ${`% ${query.trim()}%`} THEN 2
                    ELSE 3
                END,
                name
            LIMIT ${limit}
        `;

        return NextResponse.json({
            success: true,
            data: suggestions
        }, {
            headers: {
                'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
            }
        });

    } catch (error) {
        console.error('Error al obtener sugerencias:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al obtener sugerencias'
        }, { status: 500 });
    }
}
