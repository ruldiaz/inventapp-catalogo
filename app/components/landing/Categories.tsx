import Link from 'next/link';

interface Category {
    name: string;
    count: number;
}

interface CategoriesProps {
    categories: Category[];
}

export default function Categories({ categories }: CategoriesProps) {
    return (
        <section className="py-20 px-6 bg-gray-50">
            <div className="max-w-7xl mx-auto">
                <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
                    Categorías populares
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {categories.map((cat) => (
                        <Link
                            key={cat.name}
                            href={`/products?category=${encodeURIComponent(cat.name)}`}
                            className="bg-white rounded-2xl p-8 text-center border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all"
                        >
                            <div className="w-16 h-16 mx-auto mb-4 bg-blue-50 rounded-xl flex items-center justify-center">
                                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                            </div>
                            <div className="text-lg font-semibold text-gray-900">
                                {cat.name}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                                {cat.count} productos
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
