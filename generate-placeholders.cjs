const fs = require('fs');
const path = require('path');

// Función para crear una imagen SVG placeholder
function createPlaceholderSVG(rut, width = 400, height = 400) {
  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg-${rut}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#e3f2fd;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#bbdefb;stop-opacity:1" />
    </linearGradient>
  </defs>
  
  <!-- Fondo -->
  <rect width="100%" height="100%" fill="url(#bg-${rut})"/>
  
  <!-- Cara (círculo) -->
  <circle cx="${width/2}" cy="${height/2 - 20}" r="${Math.min(width, height) * 0.25}" 
          fill="#fff3e0" stroke="#ff9800" stroke-width="3"/>
  
  <!-- Ojos -->
  <circle cx="${width/2 - 40}" cy="${height/2 - 50}" r="8" fill="#333"/>
  <circle cx="${width/2 + 40}" cy="${height/2 - 50}" r="8" fill="#333"/>
  
  <!-- Nariz -->
  <circle cx="${width/2}" cy="${height/2 - 20}" r="3" fill="#ff9800"/>
  
  <!-- Boca -->
  <path d="M ${width/2 - 30} ${height/2 + 20} Q ${width/2} ${height/2 + 40} ${width/2 + 30} ${height/2 + 20}" 
        stroke="#333" stroke-width="2" fill="none"/>
  
  <!-- Texto RUT -->
  <text x="${width/2}" y="${height - 40}" text-anchor="middle" 
        font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#1976d2">
    RUT: ${rut}
  </text>
  
  <!-- Texto PLACEHOLDER -->
  <text x="${width/2}" y="${height - 15}" text-anchor="middle" 
        font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#f44336">
    PLACEHOLDER IMAGE
  </text>
</svg>`;
}

// RUTs de ejemplo
const exampleRUTs = [
  '12345678-9',
  '98765432-1',
  '11111111-1',
  '22222222-2'
];

// Crear directorio si no existe
const photosDir = path.join(__dirname, 'public', 'photos');
if (!fs.existsSync(photosDir)) {
  fs.mkdirSync(photosDir, { recursive: true });
}

// Generar imágenes SVG para cada RUT
exampleRUTs.forEach(rut => {
  const svgContent = createPlaceholderSVG(rut);
  const filePath = path.join(photosDir, `${rut}.svg`);
  
  fs.writeFileSync(filePath, svgContent);
  console.log(`Creada imagen placeholder: ${rut}.svg`);
});

console.log(`\n✅ Se han creado ${exampleRUTs.length} imágenes placeholder en ${photosDir}`);
console.log('\nNota: Para usar imágenes reales, reemplace estos archivos SVG con fotos JPG del mismo nombre.');
console.log('\nRUTs de ejemplo disponibles:');
exampleRUTs.forEach(rut => console.log(`- ${rut}`));
