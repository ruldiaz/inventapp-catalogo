'use client';

import { useState } from 'react';
import Image from 'next/image';

interface ProductImageProps {
    sku: string | null;
    name: string;
    size?: 'small' | 'medium' | 'large';
    className?: string;
}

/**
 * Componente de imagen de producto que busca imágenes locales por SKU
 * Las imágenes se almacenan en: /images/products/truper/{sku}/{sku}.jpg
 */
export default function ProductImage({ sku, name, size = 'medium', className = '' }: ProductImageProps) {
    const [hasError, setHasError] = useState(false);

    // Dimensiones según tamaño
    const dimensions = {
        small: { width: 80, height: 80 },
        medium: { width: 200, height: 200 },
        large: { width: 500, height: 500 }
    };

    const { width, height } = dimensions[size];

    // Solo intentar cargar imagen si hay SKU numérico (productos Truper/Foset/etc)
    const isNumericSku = sku && /^\d+$/.test(sku);
    const imagePath = isNumericSku ? `/images/products/truper/${sku}/${sku}.jpg` : null;

    // Si no hay SKU numérico o hubo error, mostrar placeholder
    if (!imagePath || hasError) {
        return (
            <div
                className={`bg-gray-100 flex items-center justify-center ${className}`}
                style={{ width, height }}
            >
                <svg
                    className="text-gray-300"
                    style={{ width: width * 0.3, height: height * 0.3 }}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={1.5} />
                    <circle cx="8.5" cy="8.5" r="1.5" strokeWidth={1.5} />
                    <path d="M21 15l-5-5L5 21" strokeWidth={1.5} />
                </svg>
            </div>
        );
    }

    return (
        <Image
            src={imagePath}
            alt={name}
            width={width}
            height={height}
            className={`object-contain ${className}`}
            onError={() => setHasError(true)}
            unoptimized
        />
    );
}
