'use client';

import Link from 'next/link';
import Pagination from '@/app/components/Pagination';
import Header from '@/app/components/landing/Header';
import AddToCartButton from '@/app/components/shop/AddToCartButton';
import { useProducts } from '@/app/hooks/useProducts';
import type { Product } from '@/lib/types';
import { useState } from 'react';

export default function Products() {
    const {
        products,
        pagination,
        loading,
        error,
        currentPage,
        searchTerm,
        selectedCategory,
        handlePageChange,
        handleSearch,
        handleCategoryChange
    } = useProducts();

    const [localSearch, setLocalSearch] = useState(searchTerm);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const categories = [
        { name: 'PLOMERIA', label: 'Plomería', count: 591 },
        { name: 'FERRETERIA', label: 'Ferretería', count: 421 },
        { name: 'ELECTRICO', label: 'Eléctrico', count: 278 },
        { name: 'ACERO', label: 'Acero', count: 26 },
    ];

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSearch(localSearch);
    };

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="max-w-7xl mx-auto px-6 py-32 text-center">
                    <div className="text-red-500 mb-4">{error}</div>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Reintentar
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <div className="max-w-7xl mx-auto px-6 py-6 flex gap-8">
                {/* Sidebar Filters */}
                <aside className="w-72 flex-shrink-0 hidden lg:block">
                    <div className="bg-white rounded-2xl border border-gray-200 p-6 sticky top-24">
                        <h2 className="text-lg font-semibold text-gray-900 mb-5">Filtros</h2>

                        {/* Search */}
                        <form onSubmit={handleSearchSubmit} className="mb-6">
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">
                                Buscar
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={localSearch}
                                    onChange={(e) => setLocalSearch(e.target.value)}
                                    placeholder="Buscar productos..."
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <circle cx="11" cy="11" r="8" strokeWidth={2} />
                                    <path strokeLinecap="round" strokeWidth={2} d="M21 21l-4.35-4.35" />
                                </svg>
                            </div>
                        </form>

                        {/* Categories */}
                        <div className="mb-6">
                            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3 block">
                                Categorías
                            </label>
                            <div className="flex flex-col gap-2">
                                <button
                                    onClick={() => handleCategoryChange('')}
                                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                                        !selectedCategory ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50'
                                    }`}
                                >
                                    <span className="flex-1 text-sm">Todas</span>
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat.name}
                                        onClick={() => handleCategoryChange(cat.name)}
                                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                                            selectedCategory === cat.name ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50'
                                        }`}
                                    >
                                        <span className="flex-1 text-sm text-gray-700">{cat.label}</span>
                                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                                            {cat.count}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 min-w-0">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Catálogo de Productos</h1>
                            <p className="text-sm text-gray-500 mt-1">
                                {pagination?.total || 0} productos
                                {selectedCategory && ` en "${selectedCategory}"`}
                                {searchTerm && ` para "${searchTerm}"`}
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            {/* View Toggle */}
                            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`p-2 ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-white text-gray-500'}`}
                                    aria-label="Vista de cuadrícula"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <rect x="3" y="3" width="7" height="7" strokeWidth={2} />
                                        <rect x="14" y="3" width="7" height="7" strokeWidth={2} />
                                        <rect x="3" y="14" width="7" height="7" strokeWidth={2} />
                                        <rect x="14" y="14" width="7" height="7" strokeWidth={2} />
                                    </svg>
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`p-2 ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-white text-gray-500'}`}
                                    aria-label="Vista de lista"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Mobile Search */}
                    <form onSubmit={handleSearchSubmit} className="mb-6 lg:hidden">
                        <div className="relative">
                            <input
                                type="text"
                                value={localSearch}
                                onChange={(e) => setLocalSearch(e.target.value)}
                                placeholder="Buscar productos..."
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <circle cx="11" cy="11" r="8" strokeWidth={2} />
                                <path strokeLinecap="round" strokeWidth={2} d="M21 21l-4.35-4.35" />
                            </svg>
                        </div>
                    </form>

                    {loading ? (
                        <div className="py-32 text-center text-gray-500">Cargando productos...</div>
                    ) : products.length === 0 ? (
                        <div className="py-32 text-center">
                            <div className="text-gray-500 mb-4">
                                No se encontraron productos
                                {searchTerm && ` para "${searchTerm}"`}
                                {selectedCategory && ` en "${selectedCategory}"`}
                            </div>
                            <button
                                onClick={() => {
                                    handleCategoryChange('');
                                    handleSearch('');
                                    setLocalSearch('');
                                }}
                                className="text-blue-600 hover:underline"
                            >
                                Limpiar filtros
                            </button>
                        </div>
                    ) : viewMode === 'grid' ? (
                        /* Grid View */
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                            {products.map((product: Product) => (
                                <div
                                    key={product.id}
                                    className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
                                >
                                    {/* Image */}
                                    <Link href={`/products/${product.id}`} className="block h-48 bg-gray-100 flex items-center justify-center">
                                        <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={1.5} />
                                            <circle cx="8.5" cy="8.5" r="1.5" strokeWidth={1.5} />
                                            <path d="M21 15l-5-5L5 21" strokeWidth={1.5} />
                                        </svg>
                                    </Link>
                                    {/* Info */}
                                    <div className="p-5">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                                                {product.category || 'General'}
                                            </span>
                                            <span className="text-xs text-gray-500 font-mono">
                                                {product.sku || '-'}
                                            </span>
                                        </div>
                                        <Link href={`/products/${product.id}`}>
                                            <h3 className="text-sm font-semibold text-gray-900 mb-3 line-clamp-2 h-10 hover:text-blue-600">
                                                {product.name}
                                            </h3>
                                        </Link>
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <div className="text-lg font-bold text-gray-900">
                                                    ${Number(product.price).toFixed(2)}
                                                </div>
                                                <div className={`text-xs font-medium ${
                                                    product.stock > 10 ? 'text-green-600' :
                                                    product.stock > 0 ? 'text-amber-600' : 'text-red-600'
                                                }`}>
                                                    {product.stock > 10 ? 'En stock' :
                                                     product.stock > 0 ? `${product.stock} disponibles` : 'Agotado'}
                                                </div>
                                            </div>
                                            <AddToCartButton productId={product.id} stock={product.stock ?? 0} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        /* List View */
                        <div className="flex flex-col gap-4">
                            {products.map((product: Product) => (
                                <div
                                    key={product.id}
                                    className="bg-white rounded-xl border border-gray-200 p-4 flex gap-4 hover:shadow-md transition-shadow"
                                >
                                    <Link href={`/products/${product.id}`} className="w-24 h-24 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center">
                                        <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={1.5} />
                                        </svg>
                                    </Link>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                                                        {product.category || 'General'}
                                                    </span>
                                                    <span className="text-xs text-gray-500 font-mono">
                                                        {product.sku || '-'}
                                                    </span>
                                                </div>
                                                <Link href={`/products/${product.id}`}>
                                                    <h3 className="text-sm font-semibold text-gray-900 hover:text-blue-600 truncate">
                                                        {product.name}
                                                    </h3>
                                                </Link>
                                            </div>
                                            <div className="flex items-center gap-4 flex-shrink-0">
                                                <div className="text-right">
                                                    <div className="text-lg font-bold text-gray-900">
                                                        ${Number(product.price).toFixed(2)}
                                                    </div>
                                                    <div className={`text-xs font-medium ${
                                                        product.stock > 10 ? 'text-green-600' :
                                                        product.stock > 0 ? 'text-amber-600' : 'text-red-600'
                                                    }`}>
                                                        {product.stock > 10 ? 'En stock' :
                                                         product.stock > 0 ? `${product.stock} disp.` : 'Agotado'}
                                                    </div>
                                                </div>
                                                <AddToCartButton productId={product.id} stock={product.stock ?? 0} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {pagination && pagination.totalPages > 1 && (
                        <div className="mt-8">
                            <Pagination
                                currentPage={currentPage}
                                totalPages={pagination.totalPages}
                                onPageChange={handlePageChange}
                            />
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
