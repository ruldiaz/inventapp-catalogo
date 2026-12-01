'use client';

interface QuantitySelectorProps {
    quantity: number;
    maxQuantity?: number;
    onChange: (quantity: number) => void;
    disabled?: boolean;
    size?: 'sm' | 'md';
}

export default function QuantitySelector({
    quantity,
    maxQuantity = 99,
    onChange,
    disabled = false,
    size = 'md'
}: QuantitySelectorProps) {
    const buttonClass = size === 'sm'
        ? 'w-6 h-6 text-sm'
        : 'w-8 h-8';

    const inputClass = size === 'sm'
        ? 'w-8 h-6 text-sm'
        : 'w-12 h-8';

    return (
        <div className="flex items-center gap-1">
            <button
                onClick={() => onChange(Math.max(1, quantity - 1))}
                disabled={disabled || quantity <= 1}
                className={`${buttonClass} flex items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
                aria-label="Reducir cantidad"
            >
                −
            </button>
            <input
                type="number"
                value={quantity}
                onChange={(e) => {
                    const val = parseInt(e.target.value) || 1;
                    onChange(Math.min(maxQuantity, Math.max(1, val)));
                }}
                disabled={disabled}
                min={1}
                max={maxQuantity}
                className={`${inputClass} text-center border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:opacity-50`}
            />
            <button
                onClick={() => onChange(Math.min(maxQuantity, quantity + 1))}
                disabled={disabled || quantity >= maxQuantity}
                className={`${buttonClass} flex items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
                aria-label="Aumentar cantidad"
            >
                +
            </button>
        </div>
    );
}
