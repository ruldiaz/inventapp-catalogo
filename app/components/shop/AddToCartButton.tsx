'use client';

import { useState } from 'react';
import { useCart } from '@/app/contexts/CartContext';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface AddToCartButtonProps {
    productId: string;
    stock: number;
    size?: 'sm' | 'md' | 'lg' | 'large';
    showText?: boolean;
}

export default function AddToCartButton({
    productId,
    stock,
    size = 'sm',
    showText = false
}: AddToCartButtonProps) {
    const { data: session } = useSession();
    const { addToCart, openCart } = useCart();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [added, setAdded] = useState(false);

    const handleClick = async () => {
        if (!session) {
            router.push('/login');
            return;
        }

        if (stock <= 0) return;

        setLoading(true);
        const success = await addToCart(productId);
        setLoading(false);

        if (success) {
            setAdded(true);
            openCart();
            setTimeout(() => setAdded(false), 2000);
        }
    };

    const isDisabled = loading || stock <= 0;

    const sizeClasses = {
        sm: 'p-1.5',
        md: 'p-2',
        lg: 'px-4 py-2',
        large: 'px-8 py-4 text-lg font-semibold',
    };

    const iconSizes = {
        sm: 'w-4 h-4',
        md: 'w-4 h-4',
        lg: 'w-4 h-4',
        large: 'w-5 h-5',
    };

    if (stock <= 0) {
        if (size === 'large') {
            return (
                <button disabled className="flex-1 px-8 py-4 text-lg font-semibold bg-gray-200 text-gray-500 rounded-xl cursor-not-allowed">
                    Sin stock
                </button>
            );
        }
        return (
            <span className="text-xs text-red-500 font-medium">
                Sin stock
            </span>
        );
    }

    const showButtonText = showText || size === 'large';

    return (
        <button
            onClick={handleClick}
            disabled={isDisabled}
            className={`${sizeClasses[size]} ${
                added
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-blue-600 hover:bg-blue-700'
            } text-white ${size === 'large' ? 'rounded-xl flex-1' : 'rounded-lg'} disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2`}
            aria-label={added ? 'Agregado' : 'Agregar al carrito'}
        >
            {loading ? (
                <div className={`animate-spin ${iconSizes[size]} border-2 border-white border-t-transparent rounded-full`} />
            ) : added ? (
                <svg className={iconSizes[size]} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
            ) : (
                <svg className={iconSizes[size]} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
            )}
            {showButtonText && (
                <span>{added ? 'Agregado' : 'Agregar al carrito'}</span>
            )}
        </button>
    );
}
