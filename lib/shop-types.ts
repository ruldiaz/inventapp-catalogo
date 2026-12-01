// Tipos para la tienda en línea

export interface ShopUser {
    id: string;
    email: string;
    passwordHash: string;
    name: string;
    phone: string | null;
    address: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface ShopSession {
    id: string;
    sessionToken: string;
    userId: string;
    expires: Date;
    createdAt: Date;
}

export interface ShopCart {
    id: string;
    userId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface ShopCartItem {
    id: string;
    cartId: string;
    productId: string;
    quantity: number;
    priceSnapshot: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface ShopCartItemWithProduct extends ShopCartItem {
    productName: string;
    productSku: string | null;
    productImage: string | null;
    productStock: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface ShopOrder {
    id: string;
    userId: string;
    status: OrderStatus;
    total: number;
    subtotal: number;
    shippingAddress: string;
    shippingName: string;
    shippingPhone: string | null;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface ShopOrderItem {
    id: string;
    orderId: string;
    productId: string;
    productSku: string | null;
    productName: string;
    quantity: number;
    price: number;
    createdAt: Date;
}

export interface ShopOrderWithItems extends ShopOrder {
    items: ShopOrderItem[];
}

// Tipos para formularios
export interface RegisterFormData {
    email: string;
    password: string;
    name: string;
    phone?: string;
}

export interface LoginFormData {
    email: string;
    password: string;
}

export interface CheckoutFormData {
    shippingName: string;
    shippingAddress: string;
    shippingPhone?: string;
    notes?: string;
}

// Tipos para respuestas de API
export interface ShopApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

export interface CartSummary {
    items: ShopCartItemWithProduct[];
    itemCount: number;
    subtotal: number;
}
