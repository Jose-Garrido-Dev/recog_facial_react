// script ESM para descargar modelos de face-api a public/models
// Uso: node --experimental-fetch scripts/download-face-models.js  (o en Node 18+ simplemente node)
import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'public', 'models');
const baseUrlDefault = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';

const modelNames = [
  'ssd_mobilenetv1_model',
  'face_landmark_68_model',
  'face_recognition_model'
];

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (res) => {
      if (res.statusCode !== 200) {
        file.close();
        fs.unlink(dest, () => {});
        return reject(new Error(`Failed to download ${url}, status ${res.statusCode}`));
      }
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

(async () => {
  const baseUrl = (globalThis.process && globalThis.process.argv && globalThis.process.argv[2]) || baseUrlDefault;
  console.log('Base URL para modelos:', baseUrl);

  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  for (const name of modelNames) {
    const manifestUrl = `${baseUrl}/${name}-weights_manifest.json`;
    const manifestDest = path.join(outDir, `${name}-weights_manifest.json`);
    console.log('Descargando manifest:', manifestUrl);
    try {
      await download(manifestUrl, manifestDest);
    } catch (err) {
      console.error('No se pudo descargar manifest', manifestUrl, err.message);
      continue;
    }

    // leer archivo manifest para descargar shards (.bin)
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestDest, 'utf8'));
      const files = new Set(); // Usar Set para evitar duplicados
      
      // El formato puede ser diferente según el modelo
      for (const item of manifest) {
        // Buscar en "paths" (formato nuevo de TensorFlow.js)
        if (Array.isArray(item.paths)) {
          for (const path of item.paths) {
            files.add(path);
          }
        }
        
        // Buscar en "weights" (formato anterior)
        if (Array.isArray(item.weights)) {
          for (const w of item.weights) {
            if (w.filename && w.filename.endsWith('.bin')) {
              files.add(w.filename);
            }
          }
        }
      }

      for (const f of files) {
        const fileUrl = `${baseUrl}/${f}`;
        const dest = path.join(outDir, f);
        if (fs.existsSync(dest)) {
          console.log('Ya existe, skip:', f);
          continue;
        }
        console.log('Descargando shard:', fileUrl);
        try {
          await download(fileUrl, dest);
          console.log('✅ Descargado:', f);
        } catch (err) {
          console.error('❌ Error descargando shard', fileUrl, err.message);
        }
      }
    } catch (err) {
      console.error('Error procesando manifest', manifestDest, err.message);
    }
  }

  console.log('Descarga terminada. Modelos en:', outDir);
})();
