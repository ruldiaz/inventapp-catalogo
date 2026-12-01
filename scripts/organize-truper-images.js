/**
 * Script para organizar imágenes descargadas del banco de contenido de Truper
 *
 * USO:
 * 1. Descarga las imágenes desde https://www.truper.com/banco-contenido-digital/mx/download-catalog
 * 2. Extrae los ZIPs en la carpeta: downloads/truper-raw/
 * 3. Ejecuta: node scripts/organize-truper-images.js
 *
 * El script:
 * - Lee todas las imágenes de downloads/truper-raw/
 * - Extrae el SKU del nombre del archivo (ej: 49408_1.jpg -> SKU 49408)
 * - Verifica si el SKU existe en la base de datos
 * - Copia las imágenes a public/images/products/truper/{sku}/
 */

const fs = require('fs');
const path = require('path');
const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

const SOURCE_DIR = path.join(process.cwd(), 'downloads', 'truper-raw');
const TARGET_DIR = path.join(process.cwd(), 'public', 'images', 'products', 'truper');

async function main() {
    console.log('=== Organizador de imágenes Truper ===\n');

    // Verificar carpeta fuente
    if (!fs.existsSync(SOURCE_DIR)) {
        console.log(`Carpeta fuente no existe: ${SOURCE_DIR}`);
        console.log('\nPasos:');
        console.log('1. Crea la carpeta: mkdir -p downloads/truper-raw');
        console.log('2. Descarga imágenes desde el banco de Truper');
        console.log('3. Extrae los ZIPs en downloads/truper-raw/');
        console.log('4. Ejecuta este script nuevamente');
        process.exit(1);
    }

    // Conectar a la BD
    const sql = neon(process.env.DATABASE_URL);

    // Obtener todos los SKUs numéricos de la BD
    console.log('Cargando SKUs de la base de datos...');
    const products = await sql`
        SELECT sku, name, id
        FROM public."Product"
        WHERE sku ~ '^[0-9]+$'
    `;

    const skuMap = new Map();
    products.forEach(p => skuMap.set(p.sku, p));
    console.log(`SKUs encontrados en BD: ${skuMap.size}\n`);

    // Leer archivos de la carpeta fuente (recursivamente)
    const imageFiles = [];
    function readDir(dir) {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                readDir(fullPath);
            } else if (/\.(jpg|jpeg|png|webp)$/i.test(entry.name)) {
                imageFiles.push(fullPath);
            }
        }
    }
    readDir(SOURCE_DIR);
    console.log(`Imágenes encontradas: ${imageFiles.length}\n`);

    if (imageFiles.length === 0) {
        console.log('No se encontraron imágenes. Verifica que extrajiste los ZIPs correctamente.');
        process.exit(1);
    }

    // Procesar imágenes
    let matched = 0;
    let unmatched = 0;
    const matchedSkus = new Set();
    const unmatchedFiles = [];

    for (const filePath of imageFiles) {
        const fileName = path.basename(filePath);

        // Extraer SKU del nombre (formato típico: 49408.jpg, 49408_1.jpg, 49408_01.jpg)
        const match = fileName.match(/^(\d+)/);
        if (!match) {
            unmatchedFiles.push(fileName);
            unmatched++;
            continue;
        }

        const sku = match[1];

        if (skuMap.has(sku)) {
            // Crear carpeta del producto si no existe
            const productDir = path.join(TARGET_DIR, sku);
            if (!fs.existsSync(productDir)) {
                fs.mkdirSync(productDir, { recursive: true });
            }

            // Copiar imagen
            const targetPath = path.join(productDir, fileName);
            fs.copyFileSync(filePath, targetPath);

            matched++;
            matchedSkus.add(sku);
        } else {
            unmatchedFiles.push(`${fileName} (SKU: ${sku})`);
            unmatched++;
        }
    }

    // Resumen
    console.log('=== Resumen ===');
    console.log(`Imágenes copiadas: ${matched}`);
    console.log(`Productos con imagen: ${matchedSkus.size}`);
    console.log(`Imágenes sin match: ${unmatched}`);
    console.log(`\nDestino: ${TARGET_DIR}`);

    if (unmatchedFiles.length > 0 && unmatchedFiles.length <= 20) {
        console.log('\nArchivos sin match (primeros 20):');
        unmatchedFiles.slice(0, 20).forEach(f => console.log(`  - ${f}`));
    }

    // Generar reporte
    const report = {
        timestamp: new Date().toISOString(),
        totalImages: imageFiles.length,
        matched,
        unmatched,
        productsWithImages: matchedSkus.size,
        skus: Array.from(matchedSkus)
    };

    const reportPath = path.join(process.cwd(), 'downloads', 'truper-import-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\nReporte guardado en: ${reportPath}`);
}

main().catch(err => {
    console.error('Error:', err);
    process.exit(1);
});
