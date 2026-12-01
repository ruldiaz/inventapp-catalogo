import Link from 'next/link';

export default function Hero() {
    return (
        <section className="bg-gradient-to-br from-blue-900 to-blue-500 py-20 px-6">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
                <div className="flex-1">
                    <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-6">
                        Ferretería y Plomería
                    </h1>
                    <p className="text-lg text-blue-200 mb-8 leading-relaxed">
                        Más de 1,300 productos de plomería, ferretería, eléctricos y acero.
                        Todo lo que necesitas para tu proyecto.
                    </p>
                    <div className="flex flex-wrap gap-4">
                        <Link
                            href="/products"
                            className="px-8 py-4 bg-white text-blue-900 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                        >
                            Ver productos
                        </Link>
                        <Link
                            href="/register"
                            className="px-8 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors"
                        >
                            Crear cuenta
                        </Link>
                    </div>
                </div>
                <div className="flex-1 flex justify-center">
                    <div className="w-80 h-60 bg-white/10 rounded-2xl flex items-center justify-center">
                        <svg className="w-24 h-24 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                    </div>
                </div>
            </div>
        </section>
    );
}
