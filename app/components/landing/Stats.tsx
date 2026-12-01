interface StatsProps {
    totalProducts: number;
    totalCategories: number;
}

export default function Stats({ totalProducts, totalCategories }: StatsProps) {
    const stats = [
        { value: totalProducts.toLocaleString(), label: 'Productos' },
        { value: totalCategories.toString(), label: 'Categorías' },
        { value: '500+', label: 'Clientes' },
        { value: '24/7', label: 'Soporte' },
    ];

    return (
        <section className="bg-white border-b border-gray-200 py-12 px-6">
            <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
                {stats.map((stat, idx) => (
                    <div key={idx} className="text-center">
                        <div className="text-3xl md:text-4xl font-bold text-blue-600">
                            {stat.value}
                        </div>
                        <div className="text-sm text-gray-500 mt-2">
                            {stat.label}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
