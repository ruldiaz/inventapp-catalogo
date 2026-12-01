export default function ProductsLoading() {
    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header skeleton */}
                <div className="mb-8">
                    <div className="h-9 w-64 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-5 w-40 bg-gray-200 rounded animate-pulse mt-2"></div>
                </div>

                {/* Search bar skeleton */}
                <div className="mb-6">
                    <div className="flex gap-2">
                        <div className="flex-1 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
                        <div className="w-24 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
                    </div>
                </div>

                {/* Table skeleton */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                    {['SKU', 'Nombre', 'Precio', 'Stock', 'Categoría', 'Marca'].map((header) => (
                                        <th key={header} className="px-6 py-3 text-left">
                                            <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {Array.from({ length: 10 }).map((_, i) => (
                                    <tr key={i}>
                                        <td className="px-6 py-4">
                                            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="h-4 w-40 bg-gray-200 rounded animate-pulse"></div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="h-4 w-16 bg-gray-200 rounded animate-pulse ml-auto"></div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="h-6 w-12 bg-gray-200 rounded-full animate-pulse mx-auto"></div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
