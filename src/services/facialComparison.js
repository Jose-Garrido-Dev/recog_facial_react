/**
 * Servicio de comparación facial usando análisis de píxeles
 * Nota: Para producción se recomienda usar una API de ML como Face-API.js o Azure Face API
 */
/**
 * Opcional: integración con face-api (cliente) para obtener embeddings faciales.
 * El código intenta cargar '@vladmandic/face-api' dinámicamente. Si no está
 * instalado o los modelos no están en /public/models, el servicio caerá
 * al método heurístico por luminancia (legacy).
 */
let faceapi = null;
let faceModelsLoaded = false;

const loadFaceApiModels = async () => {
  if (faceModelsLoaded) return;
  try {
    console.log('🔄 Intentando cargar face-api y modelos...');
    // Import dinámico: permite que el proyecto funcione aunque la dependencia no esté instalada
    const mod = await import('@vladmandic/face-api');
    faceapi = mod;
    console.log('✅ face-api importado exitosamente');

    // Cargar modelos desde public/models (debes colocar los archivos .bin/.json ahí)
    // Modelos recomendados: ssd_mobilenetv1, face_landmark_68, face_recognition
    const modelPath = '/models';
    console.log('📦 Cargando modelos desde:', modelPath);
    
    await faceapi.nets.ssdMobilenetv1.loadFromUri(modelPath);
    console.log('✅ ssdMobilenetv1 cargado');
    
    await faceapi.nets.faceLandmark68Net.loadFromUri(modelPath);
    console.log('✅ faceLandmark68Net cargado');
    
    await faceapi.nets.faceRecognitionNet.loadFromUri(modelPath);
    console.log('✅ faceRecognitionNet cargado');

    faceModelsLoaded = true;
    console.log('🎉 Todos los modelos face-api cargados exitosamente');
  } catch (err) {
    // Si la importación o carga falla, dejamos faceapi en null y el código usará fallback
    faceapi = null;
    faceModelsLoaded = false;
    console.warn('⚠️ face-api no disponible o modelos faltantes, usando fallback heurístico:', err.message);
  }
};

/**
 * Convierte imagen (URL o data URL) a ImageData normalizado.
 * Escala y recorta centrado para cubrir un lienzo cuadrado de tamaño `size`.
 */
const imageToImageData = (imageSrc, size = 200) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      canvas.width = size;
      canvas.height = size;

      // Calcular escala para cover (llenar y recortar centrado)
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const scale = Math.max(size / iw, size / ih);
      const sw = size / scale;
      const sh = size / scale;
      const sx = Math.max(0, (iw - sw) / 2);
      const sy = Math.max(0, (ih - sh) / 2);

      try {
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
        const imageData = ctx.getImageData(0, 0, size, size);
        resolve(imageData);
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = reject;
    img.src = imageSrc;
  });
};

/**
 * Extrae características básicas de una imagen
 * (Implementación simplificada - en producción usar Face-API.js)
 */
const extractFeatures = (imageData) => {
  const { data, width, height } = imageData;
  const features = [];

  // Usar luminancia (grayscale) por región para ser menos sensible al color/iluminación
  const regions = 8; // 8x8 = 64 regiones
  const regionWidth = Math.floor(width / regions);
  const regionHeight = Math.floor(height / regions);

  for (let y = 0; y < regions; y++) {
    for (let x = 0; x < regions; x++) {
      let totalL = 0;
      let pixelCount = 0;

      for (let py = y * regionHeight; py < (y + 1) * regionHeight && py < height; py++) {
        for (let px = x * regionWidth; px < (x + 1) * regionWidth && px < width; px++) {
          const i = (py * width + px) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          // Luminancia aproximada
          const l = 0.299 * r + 0.587 * g + 0.114 * b;
          totalL += l;
          pixelCount++;
        }
      }

      if (pixelCount > 0) {
        features.push(totalL / pixelCount);
      }
    }
  }

  return features;
};

/**
 * Obtiene descriptor (embedding) facial usando face-api para una imagen (url o data url).
 * Devuelve Float32Array de 128 dims o null si no se detecta rostro o face-api falla.
 */
const getFaceDescriptor = async (imageSrc) => {
  await loadFaceApiModels();
  if (!faceapi) return null;

  try {
    // faceapi.fetchImage funciona con data URLs y rutas públicas
    const img = await faceapi.fetchImage(imageSrc);
    const detection = await faceapi.detectSingleFace(img).withFaceLandmarks().withFaceDescriptor();
    if (!detection || !detection.descriptor) return null;
    return detection.descriptor; // Float32Array
  } catch (err) {
    console.warn('Error obteniendo descriptor con face-api:', err);
    return null;
  }
};

/**
 * Calcula la similitud entre dos vectores de características
 */
const calculateSimilarity = (features1, features2) => {
  if (features1.length !== features2.length) return 0;
  
  // Similitud coseno
  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;
  
  for (let i = 0; i < features1.length; i++) {
    dotProduct += features1[i] * features2[i];
    norm1 += features1[i] * features1[i];
    norm2 += features2[i] * features2[i];
  }
  
  if (norm1 === 0 || norm2 === 0) return 0;
  
  const similarity = dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
  return Math.max(0, similarity); // Asegurar que sea positivo
};

/**
 * Compara imagen capturada con imagen de referencia
 */
export const compareWithReference = async (capturedImage, rut) => {
  try {
    // Preferir formatos foto: jpg, png, luego svg (SVGs vectoriales distan mucho de fotos reales)
    const candidates = [`/photos/${rut}.jpg`, `/photos/${rut}.jpeg`, `/photos/${rut}.png`, `/photos/${rut}.svg`];
    let referenceImagePath = null;

    for (const p of candidates) {
      const exists = await checkImageExists(p);
      if (exists) {
        referenceImagePath = p;
        break;
      }
    }

    if (!referenceImagePath) {
  console.debug('compareWithReference: rutas intentadas =', candidates);
  throw new Error('No se encontró imagen de referencia para este RUT');
    }

    // Intentar usar face-api para obtener embeddings/descriptor
    await loadFaceApiModels();
    console.log('🔍 Comparación facial iniciada para RUT:', rut);
    console.log('📁 Imagen de referencia encontrada:', referenceImagePath);
    console.log('🧠 Modelos face-api cargados:', faceModelsLoaded);
    
    const referenceDescriptor = await getFaceDescriptor(referenceImagePath);
    const capturedDescriptor = await getFaceDescriptor(capturedImage);
    
    console.log('👤 Descriptor referencia obtenido:', !!referenceDescriptor);
    console.log('📷 Descriptor captura obtenido:', !!capturedDescriptor);

    // Si los modelos están cargados en el sistema, requerimos descriptors para aprobar
    if (faceModelsLoaded) {
      if (referenceDescriptor && capturedDescriptor) {
      // Si tenemos descriptors usamos distancia euclidiana (face recognition)
      // Distancia típica: < 0.6 = misma persona (umbral configurable)
      const threshold = 0.6; // valor recomendado para muchos modelos
      let dist = 1;
      try {
        dist = faceapi.euclideanDistance(referenceDescriptor, capturedDescriptor);
      } catch (err) {
        console.warn('Error calculando distancia euclidiana:', err);
      }
      const isMatch = dist < threshold;

      // Mapear distancia a porcentaje más intuitivo:
      // Para face-api, distancias típicas van de 0.0 (idéntico) a 1.2+ (muy diferente)
      // Convertimos a porcentaje donde 0.0 = 100% y 0.6 = 0%
      const maxDist = 0.8; // Distancia máxima esperada para el cálculo de %
      const similarity = Math.round(Math.max(0, Math.min(100, (1 - dist / maxDist) * 100)));

      console.log('📊 Resultados face-api:');
      console.log('   - Distancia euclidiana:', dist.toFixed(4));
      console.log('   - Umbral de aceptación:', threshold);
      console.log('   - ¿Es match?:', isMatch);
      console.log('   - Similitud calculada:', similarity + '%');
      console.log('   - Interpretación:', isMatch ? '✅ MISMA PERSONA' : '❌ PERSONA DIFERENTE');

      const result = {
        success: true,
        isMatch,
        similarity,
        threshold: Math.round(threshold * 100),
        referenceImagePath,
        method: 'face-api',
        distance: Number(dist.toFixed(4))
      };
      
      console.log('✅ Resultado final:', result);
      return result;
      }

      // Si los modelos están cargados pero no se obtuvieron descriptors, no auto-aprobamos.
      console.log('❌ No se pudieron obtener descriptors faciales');
      console.log('   - Descriptor referencia:', !!referenceDescriptor);
      console.log('   - Descriptor captura:', !!capturedDescriptor);
      
      return {
        success: false,
        error: 'No se pudieron obtener descriptores faciales con face-api en una o ambas imágenes. Asegúrese de que las imágenes contengan rostros claros y vuelva a intentar.',
        method: 'face-api',
        referenceImagePath
      };
    }

    console.log('⚠️ Usando método heurístico (modelos face-api no disponibles)');

    // Si no se pudo obtener descriptor con face-api (modelos no cargados), fallback al método heurístico anterior
    // Convertir imágenes a ImageData (normalizando tamaño)
    const [capturedImageData, referenceImageData] = await Promise.all([
      imageToImageData(capturedImage, 200),
      imageToImageData(referenceImagePath, 200)
    ]);

    // Extraer características de referencia
    const referenceFeatures = extractFeatures(referenceImageData);

    // Extraer características de la captura en dos variantes: normal y volteada horizontalmente
    const capturedFeaturesNormal = extractFeatures(capturedImageData);
    const flippedCapturedData = flipImageDataHorizontally(capturedImageData);
    const capturedFeaturesFlipped = extractFeatures(flippedCapturedData);

    // Calcular similitudes y elegir la mayor (maneja mirroring de webcam)
    const simNormal = calculateSimilarity(capturedFeaturesNormal, referenceFeatures);
    const simFlipped = calculateSimilarity(capturedFeaturesFlipped, referenceFeatures);
    const bestSim = Math.max(simNormal, simFlipped);
    const usedFlip = simFlipped > simNormal;

    // Umbral de aceptación (heurístico) — lo hacemos MUY estricto para evitar falsos positivos
    const threshold = 0.98; // Cambiado de 0.85 a 0.98 para ser más estricto
    const isMatch = bestSim >= threshold;

    console.log('📊 Resultados heurísticos:');
    console.log('   - Similitud normal:', Math.round(simNormal * 100) + '%');
    console.log('   - Similitud volteada:', Math.round(simFlipped * 100) + '%');
    console.log('   - Mejor similitud:', Math.round(bestSim * 100) + '%');
    console.log('   - Usó flip:', usedFlip);
    console.log('   - Umbral:', Math.round(threshold * 100) + '%');
    console.log('   - ¿Es match?:', isMatch);

    const result = {
      success: true,
      isMatch,
      similarity: Math.round(bestSim * 100),
      threshold: Math.round(threshold * 100),
      referenceImagePath,
      usedFlip,
      method: 'heuristic',
      warning: 'Heuristic fallback — less reliable than face-api; consider installing models in /public/models'
    };
    
    console.log('✅ Resultado final:', result);
    return result;
    
  } catch (error) {
    return {
      success: false,
      error: error.message,
      isMatch: false,
      similarity: 0
    };
  }
};

/**
 * Verifica si existe una imagen de referencia
 */
const checkImageExists = (imagePath) => {
  // Intentar hacer un HEAD request (más rápido y fiable en servidores estáticos)
  if (typeof fetch === 'function') {
    return fetch(imagePath, { method: 'HEAD' })
      .then(res => res.ok)
      .catch(() => {
        // Fallback a creación de Image (por compatibilidad con entornos que bloquean HEAD)
        return new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
          img.src = imagePath;
        });
      });
  }

  // Si no hay fetch, usar Image()
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = imagePath;
  });
};

/**
 * Devuelve una copia de ImageData volteada horizontalmente
 */
const flipImageDataHorizontally = (imageData) => {
  const { width, height, data } = imageData;
  const flipped = new ImageData(width, height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const srcIdx = (y * width + x) * 4;
      const dstX = width - 1 - x;
      const dstIdx = (y * width + dstX) * 4;
      flipped.data[dstIdx] = data[srcIdx];
      flipped.data[dstIdx + 1] = data[srcIdx + 1];
      flipped.data[dstIdx + 2] = data[srcIdx + 2];
      flipped.data[dstIdx + 3] = data[srcIdx + 3];
    }
  }

  return flipped;
};

/**
 * Obtiene lista de RUTs disponibles en la carpeta de fotos
 */
export const getAvailableRUTs = async () => {
  // Esta función sería útil para debugging o administración
  // En un caso real, consultarías una API
  const commonRUTs = [
    '12345678-9',
    '98765432-1',
    '11111111-1',
    '22222222-2'
  ];
  
  return commonRUTs;
};

/**
 * Simula detección de rostro en imagen
 */
export const detectFace = async (imageData) => {
  const imageElement = await imageToImageData(imageData);
  
  // Análisis básico de la imagen para detectar si hay un rostro
  // En producción usarías Face-API.js o similar
  const features = extractFeatures(imageElement);
  const hasVariation = features.some(f => f > 50); // Detectar variación de colores
  
  return {
    faceDetected: hasVariation,
    confidence: hasVariation ? Math.random() * 0.3 + 0.7 : Math.random() * 0.3, // 70-100% si se detecta, 0-30% si no
    message: hasVariation ? 'Rostro detectado correctamente' : 'No se detectó un rostro claro en la imagen'
  };
};
