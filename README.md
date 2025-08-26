# � Sistema de Verificación Facial con RUT

Una aplicación web moderna de **reconocimiento facial biométrico** que verifica la identidad de usuarios mediante RUT chileno y análisis de rostro usando **inteligencia artificial**.

## ✨ Características Principales

### 🧠 **Reconocimiento Facial Inteligente**
- **Algoritmo ML Avanzado**: Utiliza `@vladmandic/face-api` con embeddings faciales de 128 dimensiones
- **Análisis de Distancia Euclidiana**: Comparación precisa con umbral configurable (< 0.6)
- **Fallback Heurístico**: Sistema de respaldo con análisis de luminancia por regiones
- **Detección de Rostros**: Localización automática usando SSD MobileNet v1

### 🎯 **Validación y Seguridad**
- **Validación RUT**: Verificación completa del formato y dígito verificador chileno
- **Captura en Tiempo Real**: Interfaz webcam con preview y confirmación
- **Logging Detallado**: Sistema de debug con emojis para diagnóstico
- **Métricas de Confianza**: Interpretación clara de resultados (Excelente/Buena/Baja coincidencia)

### 🎨 **Interfaz de Usuario**
- **Material-UI v5**: Diseño moderno y responsive
- **Flujo Paso a Paso**: Stepper intuitivo con navegación clara
- **Información Técnica**: Display de método, distancia euclidiana y advertencias
- **Comparación Visual**: Mostrar imagen capturada vs referencia

## � Tecnologías Utilizadas

### Frontend
- **React 19.1.1** + **Vite 7.1.2** (Build ultrarrápido)
- **Material-UI 7.3.1** (Componentes modernos)
- **react-webcam 7.3.0** (Captura de cámara)
- **react-toastify** (Notificaciones elegantes)

### Inteligencia Artificial
- **@vladmandic/face-api 1.7.15** (TensorFlow.js para navegador)
- **Modelos pre-entrenados**:
  - `ssd_mobilenetv1_model` - Detección de rostros
  - `face_landmark_68_model` - Puntos faciales
  - `face_recognition_model` - Embeddings de 128D

### Herramientas
- **ESLint** con configuración moderna
- **Canvas API** para procesamiento de imágenes
- **Node.js ESM** para scripts de descarga

## 📦 Instalación y Configuración

### 1. Clonar e Instalar Dependencias
```bash
# Clonar el repositorio
git clone <repo-url>
cd reconocimiento-facial

# Instalar dependencias principales
npm install

# Instalar face-api para ML (RECOMENDADO)
npm install @vladmandic/face-api
```

### 2. Descargar Modelos de IA (Esencial)
```bash
# Opción A: Usar script automatizado (RECOMENDADO)
npm run download-models

# Opción B: Descarga manual
node scripts/download-face-models.js
```

**Nota**: Los modelos (~10MB) se descargan a `public/models/`. Sin ellos, el sistema usa algoritmo heurístico menos preciso.

### 3. Generar Imágenes de Prueba
```bash
# Crear RUTs de ejemplo con imágenes SVG
node generate-placeholders.cjs
```

### 4. Ejecutar la Aplicación
```bash
# Modo desarrollo
npm run dev

# Abrir: http://localhost:5173
```

## 🧪 Cómo Probar

### RUTs de Ejemplo Disponibles
Para probar el sistema, usa estos RUTs con imágenes de referencia:

| RUT | Archivo de Referencia |
|-----|---------------------|
| `12345678-9` | `/photos/12345678-9.svg` |
| `98765432-1` | `/photos/98765432-1.svg` |
| `11111111-1` | `/photos/11111111-1.svg` |
| `22222222-2` | `/photos/22222222-2.svg` |
| `18109382-k` | `/photos/18109382-k.jpg` |

### Flujo de Verificación
1. **📝 Ingreso RUT**: Validación automática del formato `12345678-9`
2. **📷 Captura Facial**: Autorizar webcam y capturar imagen
3. **🧠 Análisis IA**: Procesamiento con face-api o fallback heurístico
4. **📊 Resultados**: Ver similitud, método usado, y decisión final

## 📁 Arquitectura del Proyecto

```
reconocimiento-facial/
├── 🗂️ src/
│   ├── 🎨 components/
│   │   ├── FacialCapture.jsx       # 📷 Componente webcam
│   │   └── FacialVerification.jsx  # 🔐 Flujo principal
│   ├── ⚙️ services/
│   │   └── facialComparison.js     # 🧠 Motor de comparación IA
│   ├── 🛠️ utils/
│   │   ├── rutValidation.js        # ✅ Validador RUT chileno
│   │   └── generatePlaceholders.js # 🎭 Generador SVG
│   └── App.jsx                     # 🏠 Componente raíz
├── 🌐 public/
│   ├── 📁 models/                  # 🧠 Modelos TensorFlow.js
│   │   ├── ssd_mobilenetv1_model-*
│   │   ├── face_landmark_68_model-*
│   │   └── face_recognition_model-*
│   └── 📁 photos/                  # 🖼️ Imágenes de referencia
│       ├── 12345678-9.svg
│       └── *.svg, *.jpg
├── 📜 scripts/
│   └── download-face-models.js     # 📥 Descargador de modelos
└── package.json                    # 📋 Configuración npm
```

## � Detalles Técnicos

### Algoritmos de Comparación

#### 🥇 **Método Principal: face-api.js**
- **Extracción de Features**: 128 valores numéricos únicos por rostro
- **Distancia Euclidiana**: Cálculo matemático de similitud
- **Umbral de Aceptación**: < 0.6 = misma persona, ≥ 0.6 = persona diferente
- **Precisión**: ~95% en condiciones óptimas

#### 🥈 **Método Fallback: Heurístico**
- **Análisis Regional**: División facial en cuadrantes
- **Comparación RGB**: Valores de luminancia promedio
- **Umbral Estricto**: 98% (ajustado para evitar falsos positivos)
- **Limitaciones**: Sensible a iluminación y ángulos

### Interpretación de Resultados

| Distancia Euclidiana | Similitud Visual | Estado | Interpretación |
|---------------------|------------------|---------|----------------|
| 0.0 - 0.4 | 70-100% | ✅ APROBADO | 🌟 Excelente coincidencia |
| 0.4 - 0.6 | 50-70% | ✅ APROBADO | ✅ Buena coincidencia |
| 0.6+ | <50% | ❌ RECHAZADO | ⚠️ Posible persona diferente |

## 🛠️ Scripts Disponibles

```bash
# 🚀 Desarrollo
npm run dev                 # Servidor de desarrollo Vite

# 🏗️ Producción
npm run build              # Build optimizado
npm run preview            # Preview de producción

# 🤖 Utilidades
npm run download-models    # Descargar modelos IA
node generate-placeholders.cjs  # Generar RUTs de prueba

# 🧹 Calidad de Código
npm run lint               # ESLint
```

## 🚨 Consideraciones de Producción

### ⚠️ **Limitaciones Actuales**
- **Sin Detección de Vivacidad**: No previene fotos/videos estáticos
- **Almacenamiento Local**: Referencias en cliente, no servidor
- **Sin Persistencia**: Datos no se guardan entre sesiones
- **Webcam Requerida**: No funciona sin cámara

### 🔐 **Recomendaciones para Producción**
1. **Backend Seguro**: API REST con autenticación JWT
2. **Base de Datos Encriptada**: Templates biométricos seguros
3. **Detección Anti-Spoofing**: Validación de vivacidad
4. **HTTPS Obligatorio**: Certificado SSL/TLS
5. **Rate Limiting**: Prevenir ataques por fuerza bruta
6. **Auditoría**: Logging de intentos de verificación

### 📊 **Optimizaciones Sugeridas**
- **Múltiples Referencias**: Varios ángulos por persona
- **Calidad de Imagen**: Filtros de detección de blur/oscuridad
- **Modelos Actualizados**: Versiones más recientes de TensorFlow.js
- **Edge Computing**: Procesamiento en dispositivo móvil

## 🆘 Solución de Problemas

### 🔴 **Error: "face-api no disponible"**
```bash
# Verificar instalación
npm list @vladmandic/face-api

# Reinstalar si es necesario
npm install @vladmandic/face-api

# Descargar modelos
npm run download-models
```

### 📷 **Error: "No se puede acceder a la cámara"**
- ✅ Verificar permisos del navegador
- ✅ Usar HTTPS en producción
- ✅ Probar en Chrome/Firefox
- ✅ Verificar que no haya otra app usando la cámara

### 🖼️ **Error: "No se encontró imagen de referencia"**
- ✅ Usar RUTs de ejemplo válidos
- ✅ Verificar archivos en `public/photos/`
- ✅ Generar placeholders: `node generate-placeholders.cjs`

### ⚡ **Error: "Tensor shape incorrect"**
- ✅ Limpiar caché del navegador
- ✅ Re-descargar modelos: `npm run download-models`
- ✅ Verificar archivos en `public/models/`

## 🎯 Próximas Mejoras

### 🔄 **Versión 2.0 (En Desarrollo)**
- [ ] **Multi-Face Detection**: Detectar múltiples rostros
- [ ] **Age/Gender Estimation**: Estimación de edad y género
- [ ] **Emotion Recognition**: Detección de emociones
- [ ] **Real-time Processing**: Procesamiento en tiempo real
- [ ] **Mobile Optimization**: Optimización para dispositivos móviles

### 🌟 **Características Premium**
- [ ] **Face Matching API**: Integración con servicios cloud
- [ ] **Liveness Detection**: Detección de vivacidad avanzada
- [ ] **Document OCR**: Extracción de datos de cédulas
- [ ] **Audit Dashboard**: Panel de administración y reportes

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 👥 Contribuir

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crear una rama feature (`git checkout -b feature/AmazingFeature`)
3. Commit los cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

---

**🎉 ¡Sistema de Verificación Facial listo para usar!**

*Desarrollado con ❤️ y tecnologías modernas para Chile* 🇨🇱
