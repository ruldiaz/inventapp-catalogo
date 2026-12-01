export const dynamic = 'force-dynamic';

import { sql } from '@/lib/db';
import Header from './components/landing/Header';
import Hero from './components/landing/Hero';
import Stats from './components/landing/Stats';
import Categories from './components/landing/Categories';
import FeaturedProducts from './components/landing/FeaturedProducts';
import CTA from './components/landing/CTA';
import Footer from './components/landing/Footer';

async function getLandingData() {
    try {
        const categories = await sql`
            SELECT category as name, COUNT(*)::int as count
            FROM public."Product"
            WHERE "includeInCatalog" = true AND category IS NOT NULL
            GROUP BY category
            ORDER BY count DESC
            LIMIT 4
        `;

        const products = await sql`
            SELECT id::text as id, name, category, price, stock, sku
            FROM public."Product"
            WHERE "includeInCatalog" = true
            ORDER BY price DESC
            LIMIT 8
        `;

        const totals = await sql`
            SELECT
                COUNT(*)::int as "totalProducts",
                COUNT(DISTINCT category)::int as "totalCategories"
            FROM public."Product"
            WHERE "includeInCatalog" = true
        `;

        return {
            categories: categories as { name: string; count: number }[],
            products: products as { id: string; name: string; category: string | null; price: number; stock: number; sku: string | null }[],
            totalProducts: totals[0].totalProducts as number,
            totalCategories: totals[0].totalCategories as number
        };
    } catch (error) {
        console.error('Error loading landing data:', error);
        return {
            categories: [],
            products: [],
            totalProducts: 0,
            totalCategories: 0
        };
    }
}

export default async function Home() {
    const { categories, products, totalProducts, totalCategories } = await getLandingData();

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />
            <Hero />
            <Stats totalProducts={totalProducts} totalCategories={totalCategories} />
            <Categories categories={categories} />
            <FeaturedProducts products={products} />
            <CTA />
            <Footer />
        </div>
    );
}
