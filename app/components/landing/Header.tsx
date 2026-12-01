'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import UserMenu from '../shop/UserMenu';
import CartIcon from '../shop/CartIcon';

export default function Header() {
    const { data: session } = useSession();

    return (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-8">
                    <Link href="/" className="text-2xl font-bold text-gray-900">
                        inventapp
                    </Link>
                    <nav className="hidden md:flex gap-6">
                        <Link href="/products" className="text-sm text-gray-600 font-medium hover:text-gray-900">
                            Productos
                        </Link>
                        <Link href="/products" className="text-sm text-gray-600 font-medium hover:text-gray-900">
                            Categorías
                        </Link>
                    </nav>
                </div>
                <div className="flex items-center gap-4">
                    {session ? (
                        <>
                            <CartIcon />
                            <UserMenu />
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="text-sm text-gray-600 font-medium hover:text-gray-900"
                            >
                                Iniciar sesión
                            </Link>
                            <Link
                                href="/register"
                                className="text-sm px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                            >
                                Registrarse
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
