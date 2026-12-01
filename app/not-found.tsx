import Link from 'next/link';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
            <div className="text-center">
                <div className="text-6xl font-bold text-gray-300 mb-4">404</div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Página no encontrada
                </h2>
                <p className="text-gray-600 mb-6 max-w-md">
                    La página que buscas no existe o ha sido movida.
                </p>
                <Link
                    href="/"
                    className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    Ir al catálogo
                </Link>
            </div>
        </div>
    );
}
