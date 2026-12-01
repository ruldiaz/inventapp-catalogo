import { sql } from '@/lib/db';
import { hash } from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password, name, phone } = body;

        // Validaciones
        if (!email || !password || !name) {
            return NextResponse.json({
                success: false,
                error: 'Email, contraseña y nombre son requeridos'
            }, { status: 400 });
        }

        if (password.length < 6) {
            return NextResponse.json({
                success: false,
                error: 'La contraseña debe tener al menos 6 caracteres'
            }, { status: 400 });
        }

        // Verificar si el email ya existe
        const existingUser = await sql`
            SELECT id FROM public."ShopUser"
            WHERE email = ${email.toLowerCase().trim()}
            LIMIT 1
        `;

        if (existingUser.length > 0) {
            return NextResponse.json({
                success: false,
                error: 'Este email ya está registrado'
            }, { status: 400 });
        }

        // Hash de la contraseña
        const passwordHash = await hash(password, 12);

        // Crear usuario
        const newUser = await sql`
            INSERT INTO public."ShopUser" (email, "passwordHash", name, phone)
            VALUES (${email.toLowerCase().trim()}, ${passwordHash}, ${name.trim()}, ${phone || null})
            RETURNING id, email, name
        `;

        // Crear carrito vacío para el usuario
        await sql`
            INSERT INTO public."ShopCart" ("userId")
            VALUES (${newUser[0].id})
        `;

        return NextResponse.json({
            success: true,
            data: {
                id: newUser[0].id,
                email: newUser[0].email,
                name: newUser[0].name
            }
        }, { status: 201 });

    } catch (error) {
        console.error('Error en registro:', error);
        return NextResponse.json({
            success: false,
            error: 'Error al crear la cuenta'
        }, { status: 500 });
    }
}
