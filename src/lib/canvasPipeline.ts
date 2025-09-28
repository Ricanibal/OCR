// Pipeline de Canvas ultra avanzado para OCR de libros con procesamiento regional
// Incluye corrección de perspectiva, manejo de sombras, técnicas avanzadas y procesamiento por regiones

import { processImageByRegions } from './regionalProcessor';

/**
 * Convierte una imagen a escala de grises
 * @param image - HTMLImageElement o ImageBitmap
 * @returns ImageData en escala de grises
 */
export function toGrayscale(image: HTMLImageElement | ImageBitmap | HTMLCanvasElement): ImageData {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  canvas.width = image.width;
  canvas.height = image.height;
  ctx.drawImage(image, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Convertir a escala de grises usando la fórmula estándar
  for (let i = 0; i < data.length; i += 4) {
    const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    data[i] = gray;     // R
    data[i + 1] = gray; // G
    data[i + 2] = gray; // B
    // data[i + 3] mantiene el alpha
  }

  return imageData;
}

/**
 * Aplica corrección de perspectiva básica para libros abiertos
 * @param image - HTMLImageElement o ImageBitmap
 * @returns HTMLCanvasElement con corrección de perspectiva
 */
export function correctPerspective(image: HTMLImageElement | ImageBitmap | HTMLCanvasElement): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  canvas.width = image.width;
  canvas.height = image.height;

  // Aplicar una corrección de perspectiva sutil para libros abiertos
  ctx.save();
  
  // Crear una transformación de perspectiva básica
  const perspectiveMatrix = [
    1, 0.02, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1
  ];
  
  // Aplicar transformación usando transform
  ctx.transform(perspectiveMatrix[0], perspectiveMatrix[1], perspectiveMatrix[4], perspectiveMatrix[5], 0, 0);
  
  ctx.drawImage(image, 0, 0);
  ctx.restore();

  return canvas;
}

/**
 * Aplica corrección de sombras usando filtro de iluminación local
 * @param data - ImageData a procesar
 * @param kernelSize - Tamaño del kernel para corrección local (default: 15)
 * @returns ImageData con corrección de sombras
 */
export function correctShadows(data: ImageData, kernelSize: number = 15): ImageData {
  const newData = new ImageData(data.width, data.height);
  const sourceData = data.data;
  const targetData = newData.data;

  const width = data.width;
  const height = data.height;
  const halfKernel = Math.floor(kernelSize / 2);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let count = 0;

      // Calcular promedio local
      for (let ky = -halfKernel; ky <= halfKernel; ky++) {
        for (let kx = -halfKernel; kx <= halfKernel; kx++) {
          const px = Math.max(0, Math.min(width - 1, x + kx));
          const py = Math.max(0, Math.min(height - 1, y + ky));
          const pixelIndex = (py * width + px) * 4;
          
          sum += sourceData[pixelIndex];
          count++;
        }
      }

      const localAverage = sum / count;
      const pixelIndex = (y * width + x) * 4;
      const originalGray = sourceData[pixelIndex];

      // Aplicar corrección de sombras
      let correctedGray = originalGray;
      if (localAverage < 200) { // Solo corregir áreas oscuras
        const correctionFactor = 255 / Math.max(localAverage, 50);
        correctedGray = Math.min(255, originalGray * correctionFactor);
      }

      targetData[pixelIndex] = correctedGray;     // R
      targetData[pixelIndex + 1] = correctedGray; // G
      targetData[pixelIndex + 2] = correctedGray; // B
      targetData[pixelIndex + 3] = sourceData[pixelIndex + 3]; // Alpha
    }
  }

  return newData;
}

/**
 * Aplica filtro de nitidez (unsharp mask) para mejorar la definición del texto
 * @param data - ImageData a procesar
 * @param amount - Cantidad de nitidez (default: 1.5)
 * @param radius - Radio del filtro (default: 1)
 * @returns ImageData con nitidez mejorada
 */
export function unsharpMask(data: ImageData, amount: number = 1.5, radius: number = 1): ImageData {
  const blurred = gaussianBlur(data, radius);
  const newData = new ImageData(data.width, data.height);
  const sourceData = data.data;
  const blurredData = blurred.data;
  const targetData = newData.data;

  for (let i = 0; i < sourceData.length; i += 4) {
    const original = sourceData[i];
    const blurred = blurredData[i];
    const sharpened = original + amount * (original - blurred);
    
    targetData[i] = Math.max(0, Math.min(255, sharpened));     // R
    targetData[i + 1] = Math.max(0, Math.min(255, sharpened)); // G
    targetData[i + 2] = Math.max(0, Math.min(255, sharpened)); // B
    targetData[i + 3] = sourceData[i + 3]; // Alpha
  }

  return newData;
}

/**
 * Aplica filtro de desenfoque gaussiano suave para reducir ruido
 * @param data - ImageData a procesar
 * @param radius - Radio del desenfoque (default: 1)
 * @returns ImageData con desenfoque aplicado
 */
export function gaussianBlur(data: ImageData, radius: number = 1): ImageData {
  const newData = new ImageData(data.width, data.height);
  const sourceData = data.data;
  const targetData = newData.data;

  const width = data.width;
  const height = data.height;

  // Kernel gaussiano
  const kernel = [];
  const sigma = radius / 3;
  const twoSigmaSquare = 2 * sigma * sigma;
  const kernelRadius = Math.ceil(radius);

  for (let x = -kernelRadius; x <= kernelRadius; x++) {
    for (let y = -kernelRadius; y <= kernelRadius; y++) {
      const distance = x * x + y * y;
      kernel.push(Math.exp(-distance / twoSigmaSquare));
    }
  }

  // Normalizar kernel
  const kernelSum = kernel.reduce((sum, val) => sum + val, 0);
  kernel.forEach((val, i) => kernel[i] = val / kernelSum);

  // Aplicar filtro
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      let kernelIndex = 0;

      for (let ky = -kernelRadius; ky <= kernelRadius; ky++) {
        for (let kx = -kernelRadius; kx <= kernelRadius; kx++) {
          const px = Math.max(0, Math.min(width - 1, x + kx));
          const py = Math.max(0, Math.min(height - 1, y + ky));
          const pixelIndex = (py * width + px) * 4;
          
          const weight = kernel[kernelIndex++];
          r += sourceData[pixelIndex] * weight;
          g += sourceData[pixelIndex + 1] * weight;
          b += sourceData[pixelIndex + 2] * weight;
          a += sourceData[pixelIndex + 3] * weight;
        }
      }

      const pixelIndex = (y * width + x) * 4;
      targetData[pixelIndex] = Math.round(r);
      targetData[pixelIndex + 1] = Math.round(g);
      targetData[pixelIndex + 2] = Math.round(b);
      targetData[pixelIndex + 3] = Math.round(a);
    }
  }

  return newData;
}

/**
 * Aplica umbralización adaptativa mejorada con múltiples métodos
 * @param data - ImageData a procesar
 * @returns ImageData con umbralización adaptativa aplicada
 */
export function advancedAdaptiveThreshold(data: ImageData): ImageData {
  const newData = new ImageData(data.width, data.height);
  const sourceData = data.data;
  const targetData = newData.data;

  const width = data.width;
  const height = data.height;
  const blockSize = 15; // Tamaño del bloque para umbralización local
  const C = 10; // Constante a restar del promedio

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let count = 0;

      // Calcular promedio local
      for (let by = -blockSize; by <= blockSize; by++) {
        for (let bx = -blockSize; bx <= blockSize; bx++) {
          const px = Math.max(0, Math.min(width - 1, x + bx));
          const py = Math.max(0, Math.min(height - 1, y + by));
          const pixelIndex = (py * width + px) * 4;
          
          sum += sourceData[pixelIndex];
          count++;
        }
      }

      const localMean = sum / count;
      const pixelIndex = (y * width + x) * 4;
      const gray = sourceData[pixelIndex];
      
      // Umbralización adaptativa local
      const threshold = localMean - C;
      const binaryValue = gray > threshold ? 255 : 0;
      
      targetData[pixelIndex] = binaryValue;     // R
      targetData[pixelIndex + 1] = binaryValue; // G
      targetData[pixelIndex + 2] = binaryValue; // B
      targetData[pixelIndex + 3] = sourceData[pixelIndex + 3]; // Alpha
    }
  }

  return newData;
}

/**
 * Aplica mejora de contraste específicamente para texto de libros
 * @param data - ImageData a procesar
 * @param factor - Factor de contraste (default: 2.0)
 * @returns ImageData con contraste mejorado
 */
export function enhanceContrast(data: ImageData, factor: number = 2.0): ImageData {
  const newData = new ImageData(data.width, data.height);
  const sourceData = data.data;
  const targetData = newData.data;

  for (let i = 0; i < sourceData.length; i += 4) {
    const gray = sourceData[i];
    
    // Aplicar mejora de contraste más agresiva
    let enhanced = (gray - 128) * factor + 128;
    enhanced = Math.max(0, Math.min(255, enhanced));
    
    targetData[i] = enhanced;     // R
    targetData[i + 1] = enhanced; // G
    targetData[i + 2] = enhanced; // B
    targetData[i + 3] = sourceData[i + 3]; // Alpha
  }

  return newData;
}

/**
 * Redimensiona una imagen manteniendo la proporción
 * @param image - HTMLImageElement o ImageBitmap
 * @param maxWidth - Ancho máximo
 * @param maxHeight - Alto máximo
 * @returns HTMLCanvasElement con la imagen redimensionada
 */
export function resize(
  image: HTMLImageElement | ImageBitmap | HTMLCanvasElement, 
  maxWidth: number, 
  maxHeight: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  // Calcular nuevas dimensiones manteniendo proporción
  const ratio = Math.min(maxWidth / image.width, maxHeight / image.height);
  const newWidth = Math.round(image.width * ratio);
  const newHeight = Math.round(image.height * ratio);

  canvas.width = newWidth;
  canvas.height = newHeight;
  
  ctx.drawImage(image, 0, 0, newWidth, newHeight);

  return canvas;
}

/**
 * Convierte un canvas a Blob
 * @param canvas - HTMLCanvasElement
 * @param type - Tipo MIME (default: 'image/png')
 * @param quality - Calidad para JPEG (default: 0.92)
 * @returns Promise<Blob>
 */
export function toBlob(
  canvas: HTMLCanvasElement, 
  type: string = 'image/png', 
  quality: number = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Failed to convert canvas to blob'));
      }
    }, type, quality);
  });
}

/**
 * Preprocesa una imagen específicamente para OCR de libros con técnicas avanzadas y procesamiento regional
 * @param fileOrBlob - File o Blob de imagen
 * @returns Promise<Blob> - Imagen preprocesada ultra optimizada para libros
 */
export async function preprocessForBookOcr(fileOrBlob: File | Blob): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = async () => {
      try {
        console.log('📚 AdvancedBookOCR: Iniciando procesamiento ultra avanzado con análisis regional...');
        
        // Paso 1: Redimensionar a máxima resolución para mejor calidad
        const resizedCanvas = resize(img, 4000, 4000);
        console.log('📚 AdvancedBookOCR: Imagen redimensionada a ultra alta resolución');
        
        // Paso 2: Aplicar corrección de perspectiva para libros abiertos
        const perspectiveCanvas = correctPerspective(resizedCanvas);
        console.log('📚 AdvancedBookOCR: Corrección de perspectiva aplicada');
        
        // Paso 3: Convertir a escala de grises
        let processedData = toGrayscale(perspectiveCanvas);
        console.log('📚 AdvancedBookOCR: Convertido a escala de grises');
        
        // Paso 4: Corregir sombras locales
        processedData = correctShadows(processedData, 20);
        console.log('📚 AdvancedBookOCR: Corrección de sombras aplicada');
        
        // Paso 5: Aplicar desenfoque gaussiano muy suave para reducir ruido
        processedData = gaussianBlur(processedData, 0.3);
        console.log('📚 AdvancedBookOCR: Desenfoque gaussiano aplicado');
        
        // Paso 6: Mejorar contraste agresivamente para texto
        processedData = enhanceContrast(processedData, 2.5);
        console.log('📚 AdvancedBookOCR: Contraste mejorado agresivamente');
        
        // Paso 7: Aplicar filtro de nitidez para mejorar definición del texto
        processedData = unsharpMask(processedData, 2.0, 1);
        console.log('📚 AdvancedBookOCR: Nitidez mejorada');
        
        // Paso 8: Aplicar umbralización adaptativa avanzada
        processedData = advancedAdaptiveThreshold(processedData);
        console.log('📚 AdvancedBookOCR: Umbralización adaptativa avanzada aplicada');
        
        // Paso 9: NUEVO - Procesamiento regional para áreas problemáticas
        console.log('📚 AdvancedBookOCR: Iniciando procesamiento regional...');
        processedData = processImageByRegions(processedData);
        console.log('📚 AdvancedBookOCR: Procesamiento regional completado');
        
        // Paso 10: Crear canvas final y aplicar ImageData procesada
        const finalCanvas = document.createElement('canvas');
        const finalCtx = finalCanvas.getContext('2d');
        
        if (!finalCtx) {
          throw new Error('Canvas 2D context not available');
        }
        
        finalCanvas.width = processedData.width;
        finalCanvas.height = processedData.height;
        finalCtx.putImageData(processedData, 0, 0);
        console.log('📚 AdvancedBookOCR: Canvas final creado');
        
        // Paso 11: Convertir a Blob con máxima calidad
        const blob = await toBlob(finalCanvas, 'image/png', 1.0);
        console.log('📚 AdvancedBookOCR: Blob creado, tamaño:', blob.size, 'bytes');
        
        resolve(blob);
        
      } catch (error) {
        console.error('📚 AdvancedBookOCR: Error en procesamiento:', error);
        reject(error);
      }
    };
    
    img.onerror = () => {
      console.error('📚 AdvancedBookOCR: Error cargando imagen');
      reject(new Error('Failed to load image'));
    };
    
    // Crear URL del blob para cargar la imagen
    const url = URL.createObjectURL(fileOrBlob);
    console.log('📚 AdvancedBookOCR: URL creada, cargando imagen...');
    img.src = url;
    
    // Limpiar URL después de cargar
    img.onload = () => {
      URL.revokeObjectURL(url);
    };
  });
}

/**
 * Preprocesa una imagen para OCR con pipeline básico (compatibilidad)
 * @param fileOrBlob - File o Blob de imagen
 * @returns Promise<Blob> - Imagen preprocesada lista para OCR
 */
export async function preprocessForOcr(fileOrBlob: File | Blob): Promise<Blob> {
  // Usar el procesamiento ultra avanzado para libros por defecto
  return preprocessForBookOcr(fileOrBlob);
}

/**
 * Calcula el histograma de una ImageData
 * @param data - ImageData
 * @returns Array con el histograma de valores de gris (0-255)
 */
export function calculateHistogram(data: ImageData): number[] {
  const histogram = new Array(256).fill(0);
  
  for (let i = 0; i < data.data.length; i += 4) {
    histogram[data.data[i]]++;
  }
  
  return histogram;
}

/**
 * Aplica ecualización de histograma para mejorar contraste
 * @param data - ImageData a procesar
 * @returns ImageData con ecualización aplicada
 */
export function equalizeHistogram(data: ImageData): ImageData {
  const histogram = calculateHistogram(data);
  const totalPixels = data.width * data.height;
  
  // Calcular función de distribución acumulativa
  const cdf = new Array(256);
  cdf[0] = histogram[0];
  for (let i = 1; i < 256; i++) {
    cdf[i] = cdf[i - 1] + histogram[i];
  }
  
  // Normalizar CDF
  const normalizedCdf = cdf.map(val => Math.round((val / totalPixels) * 255));
  
  // Aplicar transformación
  const newData = new ImageData(data.width, data.height);
  const sourceData = data.data;
  const targetData = newData.data;
  
  for (let i = 0; i < sourceData.length; i += 4) {
    const gray = sourceData[i];
    const enhanced = normalizedCdf[gray];
    
    targetData[i] = enhanced;     // R
    targetData[i + 1] = enhanced; // G
    targetData[i + 2] = enhanced; // B
    targetData[i + 3] = sourceData[i + 3]; // Alpha
  }
  
  return newData;
}

/**
 * Rota una imagen por los grados especificados
 * @param image - HTMLImageElement o ImageBitmap
 * @param degrees - Grados de rotación
 * @returns HTMLCanvasElement con la imagen rotada
 */
export function rotate(image: HTMLImageElement | ImageBitmap | HTMLCanvasElement, degrees: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  // Calcular nuevas dimensiones para la rotación
  const radians = (degrees * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  
  const newWidth = image.width * cos + image.height * sin;
  const newHeight = image.width * sin + image.height * cos;

  canvas.width = newWidth;
  canvas.height = newHeight;

  // Centrar la imagen
  ctx.translate(newWidth / 2, newHeight / 2);
  ctx.rotate(radians);
  ctx.drawImage(image, -image.width / 2, -image.height / 2);

  return canvas;
}

/**
 * Recorta una imagen según el rectángulo especificado
 * @param image - HTMLImageElement o ImageBitmap
 * @param rect - Rectángulo de recorte {x, y, width, height}
 * @returns HTMLCanvasElement con la imagen recortada
 */
export function crop(
  image: HTMLImageElement | ImageBitmap | HTMLCanvasElement, 
  rect: { x: number; y: number; width: number; height: number }
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  canvas.width = rect.width;
  canvas.height = rect.height;
  
  ctx.drawImage(
    image,
    rect.x, rect.y, rect.width, rect.height, // Source rectangle
    0, 0, rect.width, rect.height            // Destination rectangle
  );

  return canvas;
}