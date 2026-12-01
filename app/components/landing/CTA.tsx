import Link from 'next/link';

export default function CTA() {
    return (
        <section className="py-20 px-6 bg-gray-50">
            <div className="max-w-3xl mx-auto bg-gradient-to-br from-blue-900 to-blue-500 rounded-3xl p-16 text-center">
                <h2 className="text-3xl font-bold text-white mb-4">
                    ¿Listo para comprar?
                </h2>
                <p className="text-lg text-blue-200 mb-8">
                    Crea tu cuenta gratis y empieza a disfrutar de nuestros productos
                </p>
                <Link
                    href="/register"
                    className="inline-block px-12 py-4 bg-white text-blue-900 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                >
                    Crear cuenta gratis
                </Link>
            </div>
        </section>
    );
}
