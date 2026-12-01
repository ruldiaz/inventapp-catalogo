/**
 * Procesa el CSV del catálogo de Truper y descarga las imágenes
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

const CSV_PATH = 'c:/Users/RAUL/Desktop/Raul/pyme/catalogo (2).csv';
const MAPPING_FILE = path.join(__dirname, '..', 'data', 'truper-mapping.json');
const IMAGES_DIR = path.join(__dirname, '..', 'public', 'images', 'products', 'truper');

async function main() {
    console.log('=== Procesador de Catálogo Truper ===\n');

    // 1. Leer el CSV de Truper
    console.log('1. Leyendo CSV de Truper...');
    const csvContent = fs.readFileSync(CSV_PATH, 'latin1');
    const lines = csvContent.split('\n');

    // Parsear CSV - formato: código,clave,descripción,...
    const truperMap = {};
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line.trim()) continue;

        // Extraer código y clave (primeras dos columnas)
        const parts = line.split(',');
        if (parts.length >= 2) {
            const codigo = parts[0].trim();
            const clave = parts[1].trim();
            if (codigo && clave && /^\d+$/.test(codigo)) {
                truperMap[codigo] = clave;
            }
        }
    }
    console.log(`   Productos en catálogo Truper: ${Object.keys(truperMap).length}`);

    // 2. Obtener SKUs de la BD
    console.log('\n2. Obteniendo SKUs de la base de datos...');
    const sql = neon(process.env.DATABASE_URL);
    const products = await sql`SELECT sku FROM public."Product" WHERE sku ~ '^[0-9]+$'`;
    const dbSkus = products.map(p => p.sku);
    console.log(`   SKUs en BD: ${dbSkus.length}`);

    // 3. Encontrar coincidencias
    console.log('\n3. Buscando coincidencias...');
    const matches = dbSkus.filter(sku => truperMap[sku]);
    console.log(`   ✅ Coincidencias encontradas: ${matches.length}`);

    if (matches.length === 0) {
        console.log('   ❌ No se encontraron coincidencias');
        return;
    }

    // Mostrar ejemplos
    console.log('\n   Ejemplos:');
    matches.slice(0, 10).forEach(sku => {
        console.log(`   - ${sku} -> ${truperMap[sku]}`);
    });

    // 4. Guardar mapeo
    console.log('\n4. Guardando mapeo...');
    const mapping = {};
    matches.forEach(sku => { mapping[sku] = truperMap[sku]; });

    fs.mkdirSync(path.dirname(MAPPING_FILE), { recursive: true });
    fs.writeFileSync(MAPPING_FILE, JSON.stringify(mapping, null, 2));
    console.log(`   Mapeo guardado: ${MAPPING_FILE}`);

    // 5. Descargar imágenes
    console.log('\n5. Descargando imágenes...');
    fs.mkdirSync(IMAGES_DIR, { recursive: true });

    let downloaded = 0;
    let failed = 0;
    let skipped = 0;

    for (const sku of matches) {
        const clave = truperMap[sku];
        const targetDir = path.join(IMAGES_DIR, sku);
        const targetFile = path.join(targetDir, `${sku}.jpg`);

        // Saltar si ya existe
        if (fs.existsSync(targetFile)) {
            skipped++;
            continue;
        }

        const imageUrl = `https://www.truper.com/media/import/imagenes/${clave}.jpg`;

        try {
            fs.mkdirSync(targetDir, { recursive: true });

            await new Promise((resolve, reject) => {
                const file = fs.createWriteStream(targetFile);
                https.get(imageUrl, response => {
                    if (response.statusCode === 200) {
                        response.pipe(file);
                        file.on('finish', () => {
                            file.close();
                            downloaded++;
                            if (downloaded % 50 === 0) {
                                console.log(`   Descargadas: ${downloaded}...`);
                            }
                            resolve();
                        });
                    } else {
                        fs.unlinkSync(targetFile);
                        failed++;
                        reject(new Error(`HTTP ${response.statusCode}`));
                    }
                }).on('error', err => {
                    if (fs.existsSync(targetFile)) fs.unlinkSync(targetFile);
                    failed++;
                    reject(err);
                });
            });
        } catch (err) {
            // Silenciar errores individuales
        }
    }

    console.log('\n=== RESUMEN ===');
    console.log(`Total coincidencias: ${matches.length}`);
    console.log(`Descargadas: ${downloaded}`);
    console.log(`Ya existían: ${skipped}`);
    console.log(`Fallidas: ${failed}`);
    console.log(`\nImágenes guardadas en: ${IMAGES_DIR}`);
}

main().catch(console.error);
