'use client';

import Link from 'next/link';
import Pagination from '@/app/components/Pagination';
import SearchBar from '@/app/components/SearchBar';
import CategoryFilter from '@/app/components/CategoryFilter';
import UserMenu from '@/app/components/shop/UserMenu';
import CartIcon from '@/app/components/shop/CartIcon';
import AddToCartButton from '@/app/components/shop/AddToCartButton';
import { useProducts } from '@/app/hooks/useProducts';
import type { Product } from '@/lib/types';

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

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
                <div className="text-gray-500">Cargando productos...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
                <div className="text-center">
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
            {/* Top bar */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-gray-900">inventapp</h1>
                    <div className="flex items-center gap-4">
                        <CartIcon />
                        <UserMenu />
                    </div>
                </div>
            </div>

            <div className="p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Catálogo de Productos</h1>
                    <p className="text-gray-600 mt-1">
                        {pagination?.total || 0} productos disponibles
                        {selectedCategory && ` en "${selectedCategory}"`}
                        {searchTerm && ` para "${searchTerm}"`}
                    </p>
                </div>

                {/* Filtros */}
                <div className="mb-6 flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <SearchBar
                            onSearch={handleSearch}
                            initialValue={searchTerm}
                        />
                    </div>
                    <CategoryFilter
                        selectedCategory={selectedCategory}
                        onCategoryChange={handleCategoryChange}
                    />
                </div>

                {/* Tabla */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        SKU
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Nombre
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Precio
                                    </th>
                                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Stock
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Categoría
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Marca
                                    </th>
                                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">

                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {products.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                                            {searchTerm || selectedCategory ? (
                                                <>
                                                    No se encontraron productos
                                                    {searchTerm && ` para "${searchTerm}"`}
                                                    {selectedCategory && ` en "${selectedCategory}"`}
                                                </>
                                            ) : (
                                                'No hay productos disponibles'
                                            )}
                                        </td>
                                    </tr>
                                ) : (
                                    products.map((product: Product) => (
                                        <tr
                                            key={product.id}
                                            className="hover:bg-gray-50 transition-colors duration-150"
                                        >
                                            <td className="px-6 py-4 text-sm font-mono text-gray-600">
                                                {product.sku || '-'}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                <Link
                                                    href={`/products/${product.id}`}
                                                    className="hover:text-blue-600 hover:underline"
                                                >
                                                    {product.name}
                                                </Link>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-right font-semibold text-gray-900">
                                                ${Number(product.price).toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-center">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    product.stock > 10
                                                        ? 'bg-green-100 text-green-800'
                                                        : product.stock > 0
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-red-100 text-red-800'
                                                }`}>
                                                    {product.stock ?? 0}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {product.category || '-'}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {product.brand || '-'}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <AddToCartButton
                                                    productId={product.id}
                                                    stock={product.stock ?? 0}
                                                />
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Paginación */}
                    {pagination && pagination.totalPages > 1 && (
                        <Pagination
                            currentPage={currentPage}
                            totalPages={pagination.totalPages}
                            onPageChange={handlePageChange}
                        />
                    )}
                </div>
            </div>
            </div>
        </div>
    );
}
