/**
 * Utilidades para validación y formateo de RUT chileno
 */

/**
 * Formatea un RUT agregando puntos y guión
 * @param {string} rut - RUT sin formato
 * @returns {string} - RUT formateado
 */
export const formatRUT = (rut) => {
  // Remover caracteres no numéricos excepto 'k' o 'K'
  const cleanRut = rut.replace(/[^0-9kK]/g, '').toLowerCase();
  
  if (cleanRut.length < 2) return cleanRut;
  
  // Separar número del dígito verificador
  const number = cleanRut.slice(0, -1);
  const dv = cleanRut.slice(-1);
  
  // Formatear número con puntos
  const formattedNumber = number.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  
  return `${formattedNumber}-${dv}`;
};

/**
 * Limpia un RUT removiendo puntos y guiones
 * @param {string} rut - RUT formateado
 * @returns {string} - RUT limpio
 */
export const cleanRUT = (rut) => {
  return rut.replace(/[^0-9kK]/g, '').toLowerCase();
};

/**
 * Calcula el dígito verificador de un RUT
 * @param {string} rutNumber - Solo el número del RUT
 * @returns {string} - Dígito verificador
 */
export const calculateDV = (rutNumber) => {
  let sum = 0;
  let multiplier = 2;
  
  // Calcular suma ponderada
  for (let i = rutNumber.length - 1; i >= 0; i--) {
    sum += parseInt(rutNumber[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  
  const remainder = sum % 11;
  const dv = 11 - remainder;
  
  if (dv === 11) return '0';
  if (dv === 10) return 'k';
  return dv.toString();
};

/**
 * Valida si un RUT es válido
 * @param {string} rut - RUT a validar
 * @returns {boolean} - true si es válido
 */
export const validateRUT = (rut) => {
  const cleanedRUT = cleanRUT(rut);
  
  // Verificar longitud mínima
  if (cleanedRUT.length < 2) return false;
  
  // Separar número y dígito verificador
  const rutNumber = cleanedRUT.slice(0, -1);
  const providedDV = cleanedRUT.slice(-1);
  
  // Verificar que el número solo contenga dígitos
  if (!/^\d+$/.test(rutNumber)) return false;
  
  // Verificar que el número tenga entre 7 y 8 dígitos
  if (rutNumber.length < 7 || rutNumber.length > 8) return false;
  
  // Calcular dígito verificador esperado
  const expectedDV = calculateDV(rutNumber);
  
  // Comparar dígitos verificadores
  return providedDV === expectedDV;
};

/**
 * Normaliza un RUT para uso como nombre de archivo
 * @param {string} rut - RUT a normalizar
 * @returns {string} - RUT normalizado para archivo
 */
export const normalizeRUTForFile = (rut) => {
  const cleanedRUT = cleanRUT(rut);
  if (!cleanedRUT || cleanedRUT.length < 2) return cleanedRUT;

  // Separar número y dígito verificador y formar "numero-dv" (dv en minúscula)
  const number = cleanedRUT.slice(0, -1);
  const dv = cleanedRUT.slice(-1).toLowerCase();
  return `${number}-${dv}`;
};
