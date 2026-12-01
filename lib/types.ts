export interface Product {
    id: string;
    sku: string;
    name: string;
    price: number;
    stock: number;
    category: string | null;
    brand: string | null;
    image: string | null;
    description: string | null;
}

export interface ProductSuggestion {
    id: string;
    sku: string;
    name: string;
    price: number;
    stock: number;
    image: string | null;
}

export interface PaginationData {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    pagination?: PaginationData;
}
