import { sql } from '@/lib/db';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
    try {
        const categories = await sql`
            SELECT DISTINCT category
            FROM public."Product"
            WHERE "includeInCatalog" = true
                AND category IS NOT NULL
                AND category != ''
            ORDER BY category
        `;

        return NextResponse.json({
            success: true,
            data: categories.map(row => row.category)
        }, {
            headers: {
                'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
            }
        });

    } catch (error) {
        console.error('Error al obtener categorías:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al obtener categorías'
        }, { status: 500 });
    }
}
