/**
 * Generador de imágenes placeholder para testing
 * Este script crea imágenes de ejemplo para probar el sistema
 */

export const generatePlaceholderImage = (rut, width = 400, height = 400) => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  canvas.width = width;
  canvas.height = height;
  
  // Fondo degradado
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#e3f2fd');
  gradient.addColorStop(1, '#bbdefb');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  
  // Círculo para simular rostro
  const centerX = width / 2;
  const centerY = height / 2 - 20;
  const radius = Math.min(width, height) * 0.25;
  
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
  ctx.fillStyle = '#fff3e0';
  ctx.fill();
  ctx.strokeStyle = '#ff9800';
  ctx.lineWidth = 3;
  ctx.stroke();
  
  // Ojos
  const eyeY = centerY - radius * 0.3;
  const eyeRadius = radius * 0.1;
  
  // Ojo izquierdo
  ctx.beginPath();
  ctx.arc(centerX - radius * 0.4, eyeY, eyeRadius, 0, 2 * Math.PI);
  ctx.fillStyle = '#333';
  ctx.fill();
  
  // Ojo derecho
  ctx.beginPath();
  ctx.arc(centerX + radius * 0.4, eyeY, eyeRadius, 0, 2 * Math.PI);
  ctx.fillStyle = '#333';
  ctx.fill();
  
  // Nariz
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius * 0.05, 0, 2 * Math.PI);
  ctx.fillStyle = '#ff9800';
  ctx.fill();
  
  // Boca
  ctx.beginPath();
  ctx.arc(centerX, centerY + radius * 0.4, radius * 0.3, 0, Math.PI);
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 2;
  ctx.stroke();
  
  // Texto con RUT
  ctx.fillStyle = '#1976d2';
  ctx.font = 'bold 24px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(`RUT: ${rut}`, centerX, height - 40);
  
  // Texto "PLACEHOLDER"
  ctx.fillStyle = '#f44336';
  ctx.font = 'bold 16px Arial';
  ctx.fillText('PLACEHOLDER IMAGE', centerX, height - 15);
  
  return canvas.toDataURL('image/jpeg', 0.8);
};

/**
 * Crea y descarga imágenes placeholder para RUTs de ejemplo
 */
export const createPlaceholderImages = () => {
  const exampleRUTs = [
    '12345678-9',
    '98765432-1',
    '11111111-1',
    '22222222-2'
  ];
  
  exampleRUTs.forEach(rut => {
    const imageData = generatePlaceholderImage(rut);
    
    // Crear enlace de descarga
    const link = document.createElement('a');
    link.download = `${rut}.jpg`;
    link.href = imageData;
    link.click();
  });
};
