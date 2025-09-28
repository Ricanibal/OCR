// Sistema avanzado de procesamiento por regiones para OCR
// Específicamente diseñado para manejar áreas problemáticas como bordes y esquinas

interface RegionAnalysis {
  region: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  quality: number;
  curvature: number;
  brightness: number;
  contrast: number;
  needsSpecialProcessing: boolean;
}

// Remover interfaz no utilizada
// interface RegionalOCRResult {
//   regions: Array<{
//     region: RegionAnalysis['region'];
//     text: string;
//     confidence: number;
//     quality: number;
//   }>;
//   fullText: string;
//   averageConfidence: number;
// }

/**
 * Analiza la calidad de diferentes regiones de una imagen
 * @param imageData - ImageData de la imagen
 * @returns Array de análisis por región
 */
export function analyzeImageRegions(imageData: ImageData): RegionAnalysis[] {
  console.log('🔍 RegionAnalyzer: Analizando regiones de la imagen...');
  
  const regions: RegionAnalysis[] = [];
  const width = imageData.width;
  const height = imageData.height;
  
  // Dividir la imagen en regiones de 200x200 píxeles
  const regionSize = 200;
  const overlap = 50; // Solapamiento para evitar pérdida de texto en bordes
  
  for (let y = 0; y < height; y += regionSize - overlap) {
    for (let x = 0; x < width; x += regionSize - overlap) {
      const regionWidth = Math.min(regionSize, width - x);
      const regionHeight = Math.min(regionSize, height - y);
      
      const region = {
        x,
        y,
        width: regionWidth,
        height: regionHeight
      };
      
      const analysis = analyzeRegion(imageData, region);
      regions.push(analysis);
    }
  }
  
  console.log(`🔍 RegionAnalyzer: Analizadas ${regions.length} regiones`);
  return regions;
}

/**
 * Analiza una región específica de la imagen
 * @param imageData - ImageData completa
 * @param region - Región a analizar
 * @returns Análisis de la región
 */
function analyzeRegion(imageData: ImageData, region: { x: number; y: number; width: number; height: number }): RegionAnalysis {
  const { x, y, width, height } = region;
  const data = imageData.data;
  
  let totalBrightness = 0;
  let totalContrast = 0;
  let pixelCount = 0;
  let edgePixels = 0;
  
  // Analizar píxeles de la región
  for (let py = y; py < y + height; py++) {
    for (let px = x; px < x + width; px++) {
      const index = (py * imageData.width + px) * 4;
      
      if (index >= 0 && index < data.length - 3) {
        const r = data[index];
        const g = data[index + 1];
        const b = data[index + 2];
        
        // Calcular brillo
        const brightness = (r + g + b) / 3;
        totalBrightness += brightness;
        
        // Detectar bordes (cambios bruscos de intensidad)
        if (px > x && py > y) {
          const prevIndex = ((py - 1) * imageData.width + (px - 1)) * 4;
          if (prevIndex >= 0) {
            const prevBrightness = (data[prevIndex] + data[prevIndex + 1] + data[prevIndex + 2]) / 3;
            const contrast = Math.abs(brightness - prevBrightness);
            totalContrast += contrast;
            
            if (contrast > 50) { // Umbral para detectar bordes
              edgePixels++;
            }
          }
        }
        
        pixelCount++;
      }
    }
  }
  
  const averageBrightness = totalBrightness / pixelCount;
  const averageContrast = totalContrast / pixelCount;
  const edgeRatio = edgePixels / pixelCount;
  
  // Calcular curvatura estimada basada en posición
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const imageCenterX = imageData.width / 2;
  const imageCenterY = imageData.height / 2;
  
  // Las regiones más alejadas del centro tienen más curvatura
  const distanceFromCenter = Math.sqrt(
    Math.pow(centerX - imageCenterX, 2) + Math.pow(centerY - imageCenterY, 2)
  );
  const maxDistance = Math.sqrt(
    Math.pow(imageData.width / 2, 2) + Math.pow(imageData.height / 2, 2)
  );
  const curvature = distanceFromCenter / maxDistance;
  
  // Calcular calidad general de la región
  let quality = 1.0;
  
  // Penalizar regiones con baja iluminación
  if (averageBrightness < 100) quality -= 0.3;
  else if (averageBrightness < 150) quality -= 0.1;
  
  // Penalizar regiones con bajo contraste
  if (averageContrast < 30) quality -= 0.2;
  else if (averageContrast < 50) quality -= 0.1;
  
  // Penalizar regiones con mucha curvatura
  if (curvature > 0.7) quality -= 0.4;
  else if (curvature > 0.5) quality -= 0.2;
  
  // Penalizar regiones con muchos bordes (posible ruido)
  if (edgeRatio > 0.3) quality -= 0.2;
  else if (edgeRatio > 0.2) quality -= 0.1;
  
  // Penalizar regiones en los bordes de la imagen
  const edgeDistance = Math.min(x, y, imageData.width - x - width, imageData.height - y - height);
  if (edgeDistance < 50) quality -= 0.2;
  
  quality = Math.max(0, quality);
  
  const needsSpecialProcessing = quality < 0.6 || curvature > 0.6 || averageBrightness < 120;
  
  return {
    region,
    quality,
    curvature,
    brightness: averageBrightness,
    contrast: averageContrast,
    needsSpecialProcessing
  };
}

/**
 * Aplica corrección de curvatura específica a una región
 * @param imageData - ImageData de la imagen
 * @param region - Región a corregir
 * @param curvature - Nivel de curvatura detectado
 * @returns ImageData corregida
 */
export function correctRegionCurvature(
  imageData: ImageData, 
  region: { x: number; y: number; width: number; height: number },
  curvature: number
): ImageData {
  console.log(`🔄 CurvatureCorrector: Corrigiendo curvatura en región (${region.x}, ${region.y})`);
  
  const correctedData = new ImageData(region.width, region.height);
  const sourceData = imageData.data;
  const targetData = correctedData.data;
  
  const { x, y, width, height } = region;
  
  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const sourceX = x + px;
      const sourceY = y + py;
      
      // Aplicar corrección de perspectiva basada en la curvatura
      const centerX = width / 2;
      const centerY = height / 2;
      
      // Calcular factor de corrección
      const distanceFromCenter = Math.sqrt(
        Math.pow(px - centerX, 2) + Math.pow(py - centerY, 2)
      );
      const maxDistance = Math.sqrt(centerX * centerX + centerY * centerY);
      const normalizedDistance = distanceFromCenter / maxDistance;
      
      // Aplicar corrección más agresiva en áreas con más curvatura
      const correctionFactor = 1 + (curvature * normalizedDistance * 0.3);
      
      const correctedX = Math.round(centerX + (px - centerX) / correctionFactor);
      const correctedY = Math.round(centerY + (py - centerY) / correctionFactor);
      
      // Asegurar que las coordenadas estén dentro de los límites
      const finalX = Math.max(0, Math.min(width - 1, correctedX));
      const finalY = Math.max(0, Math.min(height - 1, correctedY));
      
      const sourceIndex = (sourceY * imageData.width + sourceX) * 4;
      const targetIndex = (finalY * width + finalX) * 4;
      
      if (sourceIndex >= 0 && sourceIndex < sourceData.length - 3) {
        targetData[targetIndex] = sourceData[sourceIndex];
        targetData[targetIndex + 1] = sourceData[sourceIndex + 1];
        targetData[targetIndex + 2] = sourceData[sourceIndex + 2];
        targetData[targetIndex + 3] = sourceData[sourceIndex + 3];
      }
    }
  }
  
  console.log('🔄 CurvatureCorrector: Corrección de curvatura aplicada');
  return correctedData;
}

/**
 * Aplica procesamiento especial a regiones problemáticas
 * @param imageData - ImageData de la imagen
 * @param region - Región a procesar
 * @param analysis - Análisis de la región
 * @returns ImageData procesada
 */
export function processProblematicRegion(
  imageData: ImageData,
  region: { x: number; y: number; width: number; height: number },
  analysis: RegionAnalysis
): ImageData {
  console.log(`🔧 ProblemRegionProcessor: Procesando región problemática (${region.x}, ${region.y})`);
  
  let processedData = correctRegionCurvature(imageData, region, analysis.curvature);
  
  // Aplicar corrección de brillo si es necesario
  if (analysis.brightness < 120) {
    processedData = enhanceRegionBrightness(processedData, analysis.brightness);
  }
  
  // Aplicar corrección de contraste si es necesario
  if (analysis.contrast < 40) {
    processedData = enhanceRegionContrast(processedData, analysis.contrast);
  }
  
  // Aplicar desenfoque gaussiano más agresivo para reducir ruido
  processedData = applyAggressiveGaussianBlur(processedData, 2);
  
  // Aplicar umbralización adaptativa más agresiva
  processedData = applyAggressiveThreshold(processedData);
  
  console.log('🔧 ProblemRegionProcessor: Procesamiento especial completado');
  return processedData;
}

/**
 * Mejora el brillo de una región específica
 * @param imageData - ImageData de la región
 * @param currentBrightness - Brillo actual
 * @returns ImageData con brillo mejorado
 */
function enhanceRegionBrightness(imageData: ImageData, currentBrightness: number): ImageData {
  const newData = new ImageData(imageData.width, imageData.height);
  const sourceData = imageData.data;
  const targetData = newData.data;
  
  const brightnessFactor = Math.max(1.5, 200 / currentBrightness);
  
  for (let i = 0; i < sourceData.length; i += 4) {
    targetData[i] = Math.min(255, sourceData[i] * brightnessFactor);
    targetData[i + 1] = Math.min(255, sourceData[i + 1] * brightnessFactor);
    targetData[i + 2] = Math.min(255, sourceData[i + 2] * brightnessFactor);
    targetData[i + 3] = sourceData[i + 3];
  }
  
  return newData;
}

/**
 * Mejora el contraste de una región específica
 * @param imageData - ImageData de la región
 * @param currentContrast - Contraste actual
 * @returns ImageData con contraste mejorado
 */
function enhanceRegionContrast(imageData: ImageData, currentContrast: number): ImageData {
  const newData = new ImageData(imageData.width, imageData.height);
  const sourceData = imageData.data;
  const targetData = newData.data;
  
  const contrastFactor = Math.max(2.0, 80 / currentContrast);
  
  for (let i = 0; i < sourceData.length; i += 4) {
    const gray = (sourceData[i] + sourceData[i + 1] + sourceData[i + 2]) / 3;
    const enhanced = Math.max(0, Math.min(255, (gray - 128) * contrastFactor + 128));
    
    targetData[i] = enhanced;
    targetData[i + 1] = enhanced;
    targetData[i + 2] = enhanced;
    targetData[i + 3] = sourceData[i + 3];
  }
  
  return newData;
}

/**
 * Aplica desenfoque gaussiano agresivo
 * @param imageData - ImageData a procesar
 * @param radius - Radio del desenfoque
 * @returns ImageData con desenfoque aplicado
 */
function applyAggressiveGaussianBlur(imageData: ImageData, _radius: number): ImageData {
  const newData = new ImageData(imageData.width, imageData.height);
  const sourceData = imageData.data;
  const targetData = newData.data;
  
  const width = imageData.width;
  const height = imageData.height;
  
  // Kernel gaussiano más grande
  const kernel = [];
  const sigma = _radius / 3;
  const twoSigmaSquare = 2 * sigma * sigma;
  
  for (let x = -_radius; x <= _radius; x++) {
    for (let y = -_radius; y <= _radius; y++) {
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
      
      for (let ky = -_radius; ky <= _radius; ky++) {
        for (let kx = -_radius; kx <= _radius; kx++) {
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
 * Aplica umbralización adaptativa agresiva
 * @param imageData - ImageData a procesar
 * @returns ImageData con umbralización aplicada
 */
function applyAggressiveThreshold(imageData: ImageData): ImageData {
  const newData = new ImageData(imageData.width, imageData.height);
  const sourceData = imageData.data;
  const targetData = newData.data;
  
  const width = imageData.width;
  const height = imageData.height;
  const blockSize = 25; // Tamaño de bloque más grande para regiones problemáticas
  const C = 15; // Constante más alta para mejor separación
  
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
          
          const gray = (sourceData[pixelIndex] + sourceData[pixelIndex + 1] + sourceData[pixelIndex + 2]) / 3;
          sum += gray;
          count++;
        }
      }
      
      const localMean = sum / count;
      const pixelIndex = (y * width + x) * 4;
      const gray = (sourceData[pixelIndex] + sourceData[pixelIndex + 1] + sourceData[pixelIndex + 2]) / 3;
      
      // Umbralización adaptativa más agresiva
      const threshold = localMean - C;
      const binaryValue = gray > threshold ? 255 : 0;
      
      targetData[pixelIndex] = binaryValue;
      targetData[pixelIndex + 1] = binaryValue;
      targetData[pixelIndex + 2] = binaryValue;
      targetData[pixelIndex + 3] = sourceData[pixelIndex + 3];
    }
  }
  
  return newData;
}

/**
 * Procesa una imagen completa usando análisis por regiones
 * @param imageData - ImageData de la imagen completa
 * @returns ImageData procesada con mejoras regionales
 */
export function processImageByRegions(imageData: ImageData): ImageData {
  console.log('🌍 RegionalProcessor: Iniciando procesamiento por regiones...');
  
  const regions = analyzeImageRegions(imageData);
  const processedData = new ImageData(imageData.width, imageData.height);
  
  // Copiar datos originales
  processedData.data.set(imageData.data);
  
  // Procesar regiones problemáticas
  let processedRegions = 0;
  for (const regionAnalysis of regions) {
    if (regionAnalysis.needsSpecialProcessing) {
      console.log(`🌍 RegionalProcessor: Procesando región problemática (${regionAnalysis.region.x}, ${regionAnalysis.region.y})`);
      
      const processedRegion = processProblematicRegion(imageData, regionAnalysis.region, regionAnalysis);
      
      // Copiar región procesada al resultado final
      const { x, y, width, height } = regionAnalysis.region;
      for (let py = 0; py < height; py++) {
        for (let px = 0; px < width; px++) {
          const sourceIndex = (py * width + px) * 4;
          const targetIndex = ((y + py) * imageData.width + (x + px)) * 4;
          
          if (targetIndex >= 0 && targetIndex < processedData.data.length - 3) {
            processedData.data[targetIndex] = processedRegion.data[sourceIndex];
            processedData.data[targetIndex + 1] = processedRegion.data[sourceIndex + 1];
            processedData.data[targetIndex + 2] = processedRegion.data[sourceIndex + 2];
            processedData.data[targetIndex + 3] = processedRegion.data[sourceIndex + 3];
          }
        }
      }
      
      processedRegions++;
    }
  }
  
  console.log(`🌍 RegionalProcessor: Procesadas ${processedRegions} regiones problemáticas de ${regions.length} totales`);
  return processedData;
}
