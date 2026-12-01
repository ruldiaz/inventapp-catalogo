'use client';

import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import type { ShopCartItemWithProduct } from '@/lib/shop-types';

interface CartState {
    items: ShopCartItemWithProduct[];
    itemCount: number;
    subtotal: number;
    isLoading: boolean;
    isOpen: boolean;
}

interface CartContextType extends CartState {
    addToCart: (productId: string, quantity?: number) => Promise<boolean>;
    updateQuantity: (itemId: string, quantity: number) => Promise<boolean>;
    removeItem: (itemId: string) => Promise<boolean>;
    clearCart: () => Promise<boolean>;
    refreshCart: () => Promise<void>;
    openCart: () => void;
    closeCart: () => void;
    toggleCart: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const { data: session, status } = useSession();
    const [state, setState] = useState<CartState>({
        items: [],
        itemCount: 0,
        subtotal: 0,
        isLoading: false,
        isOpen: false,
    });

    const refreshCart = useCallback(async () => {
        if (status !== 'authenticated') {
            setState(prev => ({ ...prev, items: [], itemCount: 0, subtotal: 0 }));
            return;
        }

        setState(prev => ({ ...prev, isLoading: true }));

        try {
            const response = await fetch('/api/shop/cart');
            const result = await response.json();

            if (result.success) {
                setState(prev => ({
                    ...prev,
                    items: result.data.items,
                    itemCount: result.data.itemCount,
                    subtotal: result.data.subtotal,
                    isLoading: false,
                }));
            } else {
                setState(prev => ({ ...prev, isLoading: false }));
            }
        } catch (error) {
            console.error('Error al cargar carrito:', error);
            setState(prev => ({ ...prev, isLoading: false }));
        }
    }, [status]);

    useEffect(() => {
        if (status === 'authenticated') {
            refreshCart();
        } else if (status === 'unauthenticated') {
            setState(prev => ({ ...prev, items: [], itemCount: 0, subtotal: 0 }));
        }
    }, [status, refreshCart]);

    const addToCart = useCallback(async (productId: string, quantity = 1): Promise<boolean> => {
        if (status !== 'authenticated') {
            return false;
        }

        try {
            const response = await fetch('/api/shop/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productId, quantity }),
            });

            const result = await response.json();

            if (result.success) {
                await refreshCart();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error al agregar al carrito:', error);
            return false;
        }
    }, [status, refreshCart]);

    const updateQuantity = useCallback(async (itemId: string, quantity: number): Promise<boolean> => {
        try {
            const response = await fetch(`/api/shop/cart/${itemId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ quantity }),
            });

            const result = await response.json();

            if (result.success) {
                await refreshCart();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error al actualizar cantidad:', error);
            return false;
        }
    }, [refreshCart]);

    const removeItem = useCallback(async (itemId: string): Promise<boolean> => {
        try {
            const response = await fetch(`/api/shop/cart/${itemId}`, {
                method: 'DELETE',
            });

            const result = await response.json();

            if (result.success) {
                await refreshCart();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error al eliminar item:', error);
            return false;
        }
    }, [refreshCart]);

    const clearCart = useCallback(async (): Promise<boolean> => {
        try {
            const response = await fetch('/api/shop/cart/clear', {
                method: 'DELETE',
            });

            const result = await response.json();

            if (result.success) {
                setState(prev => ({ ...prev, items: [], itemCount: 0, subtotal: 0 }));
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error al vaciar carrito:', error);
            return false;
        }
    }, []);

    const openCart = useCallback(() => {
        setState(prev => ({ ...prev, isOpen: true }));
    }, []);

    const closeCart = useCallback(() => {
        setState(prev => ({ ...prev, isOpen: false }));
    }, []);

    const toggleCart = useCallback(() => {
        setState(prev => ({ ...prev, isOpen: !prev.isOpen }));
    }, []);

    return (
        <CartContext.Provider value={{
            ...state,
            addToCart,
            updateQuantity,
            removeItem,
            clearCart,
            refreshCart,
            openCart,
            closeCart,
            toggleCart,
        }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart debe usarse dentro de CartProvider');
    }
    return context;
}
