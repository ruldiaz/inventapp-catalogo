'use client';

import Link from 'next/link';
import AddToCartButton from '../shop/AddToCartButton';

interface Product {
    id: string;
    name: string;
    category: string | null;
    price: number;
    stock: number;
    sku: string | null;
}

interface FeaturedProductsProps {
    products: Product[];
}

export default function FeaturedProducts({ products }: FeaturedProductsProps) {
    return (
        <section className="py-20 px-6 bg-white">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-12">
                    <h2 className="text-3xl font-bold text-gray-900">
                        Productos destacados
                    </h2>
                    <Link
                        href="/products"
                        className="text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                        Ver todos →
                    </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.map((product) => (
                        <div
                            key={product.id}
                            className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
                        >
                            <div className="h-48 bg-gray-100 flex items-center justify-center">
                                <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={1.5} />
                                    <circle cx="8.5" cy="8.5" r="1.5" strokeWidth={1.5} />
                                    <path d="M21 15l-5-5L5 21" strokeWidth={1.5} />
                                </svg>
                            </div>
                            <div className="p-5">
                                <div className="text-xs text-gray-500 mb-1">
                                    {product.category || 'General'}
                                </div>
                                <div className="text-base font-semibold text-gray-900 mb-2 line-clamp-2 h-12">
                                    {product.name}
                                </div>
                                <div className="flex justify-between items-center">
                                    <div className="text-xl font-bold text-gray-900">
                                        ${Number(product.price).toFixed(2)}
                                    </div>
                                    <AddToCartButton
                                        productId={product.id}
                                        stock={product.stock}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
