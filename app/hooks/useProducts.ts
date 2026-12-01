'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { Product, PaginationData } from '@/lib/types';
import { PAGINATION } from '@/lib/constants';

export function useProducts(initialPage = 1, limit = PAGINATION.DEFAULT_LIMIT) {
    const [products, setProducts] = useState<Product[]>([]);
    const [pagination, setPagination] = useState<PaginationData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(initialPage);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const isMounted = useRef(false);
    const abortControllerRef = useRef<AbortController | null>(null);

    const fetchProducts = useCallback(async (page: number, search: string, category: string) => {
        // Cancelar request anterior
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        abortControllerRef.current = new AbortController();
        setLoading(true);
        setError(null);

        try {
            const params = new URLSearchParams({
                page: String(page),
                limit: String(limit),
                search: search,
            });

            if (category) {
                params.set('category', category);
            }

            const response = await fetch(`/api/products?${params}`, {
                signal: abortControllerRef.current.signal
            });

            const result = await response.json();

            if (result.success) {
                setProducts(result.data);
                setPagination(result.pagination);
            } else {
                setError(result.error || 'Error al cargar productos');
            }
        } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') {
                return; // Ignorar errores de cancelación
            }
            console.error('Error al cargar productos:', err);
            setError('Error de conexión');
        } finally {
            setLoading(false);
        }
    }, [limit]);

    useEffect(() => {
        if (!isMounted.current) {
            isMounted.current = true;
            fetchProducts(currentPage, searchTerm, selectedCategory);
        }

        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [fetchProducts, currentPage, searchTerm, selectedCategory]);

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= (pagination?.totalPages || 1)) {
            setCurrentPage(page);
            fetchProducts(page, searchTerm, selectedCategory);
        }
    };

    const handleSearch = (term: string) => {
        setSearchTerm(term);
        setCurrentPage(1);
        fetchProducts(1, term, selectedCategory);
    };

    const handleCategoryChange = (category: string) => {
        setSelectedCategory(category);
        setCurrentPage(1);
        fetchProducts(1, searchTerm, category);
    };

    return {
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
    };
}
