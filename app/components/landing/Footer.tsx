import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="bg-gray-900 py-16 px-6">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    <div className="md:col-span-1">
                        <div className="text-2xl font-bold text-white mb-4">inventapp</div>
                        <p className="text-sm text-gray-400 leading-relaxed">
                            Tu ferretería en línea. Productos de plomería, eléctricos, acero y más.
                        </p>
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-white mb-4">Tienda</div>
                        <div className="flex flex-col gap-3">
                            <Link href="/products" className="text-sm text-gray-400 hover:text-white">
                                Productos
                            </Link>
                            <Link href="/products" className="text-sm text-gray-400 hover:text-white">
                                Categorías
                            </Link>
                        </div>
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-white mb-4">Cuenta</div>
                        <div className="flex flex-col gap-3">
                            <Link href="/login" className="text-sm text-gray-400 hover:text-white">
                                Mi cuenta
                            </Link>
                            <Link href="/orders" className="text-sm text-gray-400 hover:text-white">
                                Mis pedidos
                            </Link>
                        </div>
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-white mb-4">Soporte</div>
                        <div className="flex flex-col gap-3">
                            <span className="text-sm text-gray-400">Ayuda</span>
                            <span className="text-sm text-gray-400">Contacto</span>
                        </div>
                    </div>
                </div>
                <div className="border-t border-gray-700 pt-8 text-center">
                    <p className="text-sm text-gray-500">
                        © {new Date().getFullYear()} inventapp. Todos los derechos reservados.
                    </p>
                </div>
            </div>
        </footer>
    );
}
