import { sql } from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Header from '@/app/components/landing/Header';
import AddToCartButton from '@/app/components/shop/AddToCartButton';

export const dynamic = 'force-dynamic';

interface Product {
    id: string;
    name: string;
    sku: string | null;
    price: number;
    stock: number;
    category: string | null;
    brand: string | null;
}

async function getProduct(id: string): Promise<Product | null> {
    try {
        const products = await sql`
            SELECT
                id::text as id,
                name,
                sku,
                price,
                stock,
                category,
                brand
            FROM public."Product"
            WHERE id::text = ${id}
            AND "includeInCatalog" = true
            LIMIT 1
        `;
        return products[0] as Product || null;
    } catch (error) {
        console.error('Error getting product:', error);
        return null;
    }
}

export default async function ProductPage({
    params
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params;
    const product = await getProduct(id);

    if (!product) {
        notFound();
    }

    const inStock = product.stock > 0;

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            {/* Breadcrumb */}
            <div className="max-w-7xl mx-auto px-6 py-4">
                <div className="flex items-center gap-2 text-sm">
                    <Link href="/" className="text-gray-500 hover:text-gray-700">
                        Inicio
                    </Link>
                    <span className="text-gray-400">/</span>
                    <Link href="/products" className="text-gray-500 hover:text-gray-700">
                        Productos
                    </Link>
                    {product.category && (
                        <>
                            <span className="text-gray-400">/</span>
                            <Link
                                href={`/products?category=${encodeURIComponent(product.category)}`}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                {product.category}
                            </Link>
                        </>
                    )}
                    <span className="text-gray-400">/</span>
                    <span className="text-gray-900 truncate max-w-xs">{product.name}</span>
                </div>
            </div>

            {/* Product Detail */}
            <div className="max-w-7xl mx-auto px-6 pb-12">
                <div className="bg-white rounded-2xl border border-gray-200 p-8 md:p-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">

                        {/* Image */}
                        <div className="flex flex-col gap-4">
                            <div className="aspect-square bg-gray-100 rounded-xl flex items-center justify-center">
                                <svg className="w-24 h-24 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={1.5} />
                                    <circle cx="8.5" cy="8.5" r="1.5" strokeWidth={1.5} />
                                    <path d="M21 15l-5-5L5 21" strokeWidth={1.5} />
                                </svg>
                            </div>
                            <div className="flex gap-3">
                                <div className="w-20 h-20 bg-gray-100 rounded-lg border-2 border-blue-600"></div>
                                <div className="w-20 h-20 bg-gray-100 rounded-lg border-2 border-transparent"></div>
                                <div className="w-20 h-20 bg-gray-100 rounded-lg border-2 border-transparent"></div>
                            </div>
                        </div>

                        {/* Info */}
                        <div className="flex flex-col gap-6">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    {product.category && (
                                        <span className="text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                                            {product.category}
                                        </span>
                                    )}
                                    {product.sku && (
                                        <span className="text-xs text-gray-500 font-mono">
                                            SKU: {product.sku}
                                        </span>
                                    )}
                                </div>
                                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                                    {product.name}
                                </h1>
                                {product.brand && (
                                    <p className="text-gray-500 mt-1">Marca: {product.brand}</p>
                                )}
                            </div>

                            <div className="flex items-baseline gap-4">
                                <span className="text-4xl font-bold text-gray-900">
                                    ${Number(product.price).toFixed(2)}
                                </span>
                                <span className="text-sm text-gray-500">IVA incluido</span>
                            </div>

                            {/* Stock */}
                            <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${inStock ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                <span className={`text-sm font-medium ${inStock ? 'text-green-600' : 'text-red-600'}`}>
                                    {inStock ? `En stock (${product.stock} disponibles)` : 'Agotado'}
                                </span>
                            </div>

                            {/* Add to Cart */}
                            <div className="flex gap-3 pt-2">
                                <AddToCartButton
                                    productId={product.id}
                                    stock={product.stock}
                                    size="large"
                                />
                            </div>

                            {/* Features */}
                            <div className="border-t border-gray-200 pt-6 flex flex-col gap-4">
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7"/>
                                    </svg>
                                    <span className="text-sm text-gray-600">Envío gratis en compras mayores a $500</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                    </svg>
                                    <span className="text-sm text-gray-600">Garantía de 30 días</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                                    </svg>
                                    <span className="text-sm text-gray-600">Pago seguro</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Description */}
                <div className="bg-white rounded-2xl border border-gray-200 p-8 mt-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Descripción del producto</h2>
                    <p className="text-gray-600 leading-relaxed">
                        Producto de alta calidad{product.brand ? ` de la marca ${product.brand}` : ''}.
                        {product.category === 'PLOMERIA' && ' Ideal para instalaciones de plomería profesionales y residenciales.'}
                        {product.category === 'ELECTRICO' && ' Ideal para instalaciones eléctricas profesionales y residenciales.'}
                        {product.category === 'FERRETERIA' && ' Herramienta de ferretería de uso profesional y doméstico.'}
                        {product.category === 'ACERO' && ' Material de acero de alta resistencia para construcción.'}
                        {' '}Fabricado con materiales resistentes y duraderos.
                    </p>
                </div>
            </div>
        </div>
    );
}
