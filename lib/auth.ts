import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { compare } from 'bcryptjs';
import { sql } from '@/lib/db';
import type { ShopUser } from '@/lib/shop-types';

export const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        Credentials({
            name: 'credentials',
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Contraseña', type: 'password' }
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    return null;
                }

                const email = credentials.email as string;
                const password = credentials.password as string;

                const users = await sql`
                    SELECT id, email, "passwordHash", name, phone, address
                    FROM public."ShopUser"
                    WHERE email = ${email}
                    LIMIT 1
                ` as ShopUser[];

                if (users.length === 0) {
                    return null;
                }

                const user = users[0];
                const isValid = await compare(password, user.passwordHash);

                if (!isValid) {
                    return null;
                }

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                };
            }
        })
    ],
    pages: {
        signIn: '/login',
        error: '/login',
    },
    session: {
        strategy: 'jwt',
        maxAge: 30 * 24 * 60 * 60, // 30 días
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user && token.id) {
                session.user.id = token.id as string;
            }
            return session;
        },
    },
});

// Tipos extendidos para NextAuth
declare module 'next-auth' {
    interface User {
        id: string;
    }
    interface Session {
        user: {
            id: string;
            email: string;
            name: string;
        };
    }
}
