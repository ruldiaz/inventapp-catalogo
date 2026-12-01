import { neon } from '@neondatabase/serverless';
import { config } from 'dotenv';

config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

async function runMigrations() {
    console.log('Ejecutando migraciones...\n');

    // ShopUser
    console.log('Creando ShopUser...');
    await sql`
        CREATE TABLE IF NOT EXISTS public."ShopUser" (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            email VARCHAR(255) UNIQUE NOT NULL,
            "passwordHash" VARCHAR(255) NOT NULL,
            name VARCHAR(255) NOT NULL,
            phone VARCHAR(50),
            address TEXT,
            "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_shop_user_email ON public."ShopUser"(email)`;
    console.log('✓ ShopUser');

    // ShopSession
    console.log('Creando ShopSession...');
    await sql`
        CREATE TABLE IF NOT EXISTS public."ShopSession" (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            "sessionToken" VARCHAR(255) UNIQUE NOT NULL,
            "userId" UUID NOT NULL REFERENCES public."ShopUser"(id) ON DELETE CASCADE,
            expires TIMESTAMP WITH TIME ZONE NOT NULL,
            "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_shop_session_token ON public."ShopSession"("sessionToken")`;
    await sql`CREATE INDEX IF NOT EXISTS idx_shop_session_user ON public."ShopSession"("userId")`;
    console.log('✓ ShopSession');

    // ShopCart
    console.log('Creando ShopCart...');
    await sql`
        CREATE TABLE IF NOT EXISTS public."ShopCart" (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            "userId" UUID UNIQUE NOT NULL REFERENCES public."ShopUser"(id) ON DELETE CASCADE,
            "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_shop_cart_user ON public."ShopCart"("userId")`;
    console.log('✓ ShopCart');

    // ShopCartItem
    console.log('Creando ShopCartItem...');
    await sql`
        CREATE TABLE IF NOT EXISTS public."ShopCartItem" (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            "cartId" UUID NOT NULL REFERENCES public."ShopCart"(id) ON DELETE CASCADE,
            "productId" VARCHAR(255) NOT NULL,
            quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
            "priceSnapshot" DECIMAL(12,2) NOT NULL,
            "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            UNIQUE("cartId", "productId")
        )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_shop_cart_item_cart ON public."ShopCartItem"("cartId")`;
    console.log('✓ ShopCartItem');

    // ShopOrder
    console.log('Creando ShopOrder...');
    await sql`
        CREATE TABLE IF NOT EXISTS public."ShopOrder" (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            "userId" UUID NOT NULL REFERENCES public."ShopUser"(id) ON DELETE RESTRICT,
            status VARCHAR(50) NOT NULL DEFAULT 'pending',
            total DECIMAL(12,2) NOT NULL,
            subtotal DECIMAL(12,2) NOT NULL,
            "shippingAddress" TEXT NOT NULL,
            "shippingName" VARCHAR(255) NOT NULL,
            "shippingPhone" VARCHAR(50),
            notes TEXT,
            "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_shop_order_user ON public."ShopOrder"("userId")`;
    await sql`CREATE INDEX IF NOT EXISTS idx_shop_order_status ON public."ShopOrder"(status)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_shop_order_created ON public."ShopOrder"("createdAt" DESC)`;
    console.log('✓ ShopOrder');

    // ShopOrderItem
    console.log('Creando ShopOrderItem...');
    await sql`
        CREATE TABLE IF NOT EXISTS public."ShopOrderItem" (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            "orderId" UUID NOT NULL REFERENCES public."ShopOrder"(id) ON DELETE CASCADE,
            "productId" VARCHAR(255) NOT NULL,
            "productSku" VARCHAR(100),
            "productName" VARCHAR(255) NOT NULL,
            quantity INTEGER NOT NULL CHECK (quantity > 0),
            price DECIMAL(12,2) NOT NULL,
            "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )
    `;
    await sql`CREATE INDEX IF NOT EXISTS idx_shop_order_item_order ON public."ShopOrderItem"("orderId")`;
    console.log('✓ ShopOrderItem');

    // Verificar
    console.log('\n=== Tablas Shop creadas ===');
    const tables = await sql`
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name LIKE 'Shop%'
        ORDER BY table_name
    `;
    tables.forEach(t => console.log('✓ ' + t.table_name));

    console.log('\n¡Migraciones completadas!');
}

runMigrations().catch(console.error);
