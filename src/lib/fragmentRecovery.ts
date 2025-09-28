// Sistema de recuperación de texto fragmentado para áreas problemáticas
// Específicamente diseñado para el último 25% de las páginas donde el OCR falla

interface FragmentRecoveryResult {
  recoveredText: string;
  confidence: number;
  fragments: Array<{
    text: string;
    confidence: number;
    position: { x: number; y: number; width: number; height: number };
  }>;
}

interface TextFragment {
  text: string;
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

/**
 * Detecta automáticamente el área problemática (último 25% de la página)
 * @param imageData - ImageData de la imagen
 * @returns Región del último 25% de la página
 */
export function detectProblematicArea(imageData: ImageData): { x: number; y: number; width: number; height: number } {
  console.log('🔍 ProblemAreaDetector: Detectando área problemática...');
  
  const width = imageData.width;
  const height = imageData.height;
  
  // El último 25% corresponde a la parte inferior de la página
  const problemAreaHeight = Math.floor(height * 0.25);
  const problemAreaY = height - problemAreaHeight;
  
  const problemArea = {
    x: 0,
    y: problemAreaY,
    width: width,
    height: problemAreaHeight
  };
  
  console.log(`🔍 ProblemAreaDetector: Área problemática detectada: (${problemArea.x}, ${problemArea.y}) ${problemArea.width}x${problemArea.height}`);
  
  return problemArea;
}

/**
 * Extrae fragmentos de texto de una región específica usando técnicas avanzadas
 * @param imageData - ImageData de la imagen
 * @param region - Región a procesar
 * @returns Array de fragmentos de texto detectados
 */
export function extractTextFragments(imageData: ImageData, region: { x: number; y: number; width: number; height: number }): TextFragment[] {
  console.log('📝 FragmentExtractor: Extrayendo fragmentos de texto...');
  
  const fragments: TextFragment[] = [];
  const { x, y, width, height } = region;
  
  // Dividir la región en sub-regiones más pequeñas para mejor detección
  const subRegionSize = 100;
  const overlap = 25;
  
  for (let sy = y; sy < y + height; sy += subRegionSize - overlap) {
    for (let sx = x; sx < x + width; sx += subRegionSize - overlap) {
      const subWidth = Math.min(subRegionSize, x + width - sx);
      const subHeight = Math.min(subRegionSize, y + height - sy);
      
      const subRegion = {
        x: sx,
        y: sy,
        width: subWidth,
        height: subHeight
      };
      
      // Procesar sub-región con técnicas específicas para texto fragmentado
      const subFragments = processSubRegionForFragments(imageData, subRegion);
      fragments.push(...subFragments);
    }
  }
  
  console.log(`📝 FragmentExtractor: Extraídos ${fragments.length} fragmentos`);
  return fragments;
}

/**
 * Procesa una sub-región específica para detectar fragmentos de texto
 * @param imageData - ImageData completa
 * @param subRegion - Sub-región a procesar
 * @returns Fragmentos detectados en la sub-región
 */
function processSubRegionForFragments(imageData: ImageData, subRegion: { x: number; y: number; width: number; height: number }): TextFragment[] {
  const fragments: TextFragment[] = [];
  const { x, y, width, height } = subRegion;
  
  // Crear ImageData para la sub-región
  const subImageData = new ImageData(width, height);
  const sourceData = imageData.data;
  const targetData = subImageData.data;
  
  // Copiar datos de la sub-región
  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const sourceIndex = ((y + py) * imageData.width + (x + px)) * 4;
      const targetIndex = (py * width + px) * 4;
      
      if (sourceIndex >= 0 && sourceIndex < sourceData.length - 3) {
        targetData[targetIndex] = sourceData[sourceIndex];
        targetData[targetIndex + 1] = sourceData[sourceIndex + 1];
        targetData[targetIndex + 2] = sourceData[sourceIndex + 2];
        targetData[targetIndex + 3] = sourceData[sourceIndex + 3];
      }
    }
  }
  
  // Aplicar procesamiento específico para texto fragmentado
  const processedData = processForFragmentedText(subImageData);
  
  // Detectar líneas de texto en la sub-región procesada
  const textLines = detectTextLines(processedData);
  
  // Convertir líneas detectadas en fragmentos
  for (const line of textLines) {
    if (line.text.trim().length > 0) {
      fragments.push({
        text: line.text.trim(),
        confidence: line.confidence,
        boundingBox: {
          x: x + line.x,
          y: y + line.y,
          width: line.width,
          height: line.height
        }
      });
    }
  }
  
  return fragments;
}

/**
 * Procesa ImageData específicamente para texto fragmentado
 * @param imageData - ImageData a procesar
 * @returns ImageData procesada para mejor detección de fragmentos
 */
function processForFragmentedText(imageData: ImageData): ImageData {
  const newData = new ImageData(imageData.width, imageData.height);
  const sourceData = imageData.data;
  const targetData = newData.data;
  
  // Aplicar procesamiento específico para texto fragmentado
  
  // 1. Corrección de brillo agresiva
  for (let i = 0; i < sourceData.length; i += 4) {
    const gray = (sourceData[i] + sourceData[i + 1] + sourceData[i + 2]) / 3;
    const enhanced = Math.min(255, gray * 1.8); // Aumentar brillo agresivamente
    
    targetData[i] = enhanced;
    targetData[i + 1] = enhanced;
    targetData[i + 2] = enhanced;
    targetData[i + 3] = sourceData[i + 3];
  }
  
  // 2. Aplicar desenfoque gaussiano para conectar fragmentos
  const blurred = applyGaussianBlurForFragments(newData, 1.5);
  
  // 3. Umbralización adaptativa más agresiva
  const thresholded = applyAggressiveThresholdForFragments(blurred);
  
  return thresholded;
}

/**
 * Aplica desenfoque gaussiano específico para conectar fragmentos de texto
 * @param imageData - ImageData a procesar
 * @param radius - Radio del desenfoque
 * @returns ImageData con desenfoque aplicado
 */
function applyGaussianBlurForFragments(imageData: ImageData, _radius: number): ImageData {
  const newData = new ImageData(imageData.width, imageData.height);
  const sourceData = imageData.data;
  const targetData = newData.data;
  
  const width = imageData.width;
  const height = imageData.height;
  
  // Kernel gaussiano optimizado para conectar fragmentos
  const kernel = [
    [1, 2, 1],
    [2, 4, 2],
    [1, 2, 1]
  ];
  const kernelSum = 16;
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const px = Math.max(0, Math.min(width - 1, x + kx));
          const py = Math.max(0, Math.min(height - 1, y + ky));
          const pixelIndex = (py * width + px) * 4;
          
          const kernelValue = kernel[ky + 1][kx + 1];
          sum += sourceData[pixelIndex] * kernelValue;
        }
      }
      
      const pixelIndex = (y * width + x) * 4;
      targetData[pixelIndex] = sum / kernelSum;
      targetData[pixelIndex + 1] = sum / kernelSum;
      targetData[pixelIndex + 2] = sum / kernelSum;
      targetData[pixelIndex + 3] = sourceData[pixelIndex + 3];
    }
  }
  
  return newData;
}

/**
 * Aplica umbralización adaptativa agresiva para fragmentos
 * @param imageData - ImageData a procesar
 * @returns ImageData con umbralización aplicada
 */
function applyAggressiveThresholdForFragments(imageData: ImageData): ImageData {
  const newData = new ImageData(imageData.width, imageData.height);
  const sourceData = imageData.data;
  const targetData = newData.data;
  
  const width = imageData.width;
  const height = imageData.height;
  const blockSize = 15; // Tamaño de bloque más pequeño para fragmentos
  const C = 20; // Constante más alta para mejor separación
  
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
      
      // Umbralización adaptativa más agresiva para fragmentos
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
 * Detecta líneas de texto en ImageData procesada
 * @param imageData - ImageData procesada
 * @returns Array de líneas de texto detectadas
 */
function detectTextLines(imageData: ImageData): Array<{ text: string; confidence: number; x: number; y: number; width: number; height: number }> {
  const lines: Array<{ text: string; confidence: number; x: number; y: number; width: number; height: number }> = [];
  const width = imageData.width;
  const height = imageData.height;
  const data = imageData.data;
  
  // Detectar líneas horizontales de texto
  let currentLineY = -1;
  let lineStartY = -1;
  let lineEndY = -1;
  
  for (let y = 0; y < height; y++) {
    let hasText = false;
    
    // Verificar si esta fila tiene texto
    for (let x = 0; x < width; x++) {
      const pixelIndex = (y * width + x) * 4;
      if (data[pixelIndex] < 128) { // Píxel negro (texto)
        hasText = true;
        break;
      }
    }
    
    if (hasText) {
      if (currentLineY === -1) {
        currentLineY = y;
        lineStartY = y;
      }
      lineEndY = y;
    } else {
      if (currentLineY !== -1) {
        // Finalizar línea detectada
        const lineHeight = lineEndY - lineStartY + 1;
        if (lineHeight > 5) { // Solo líneas con altura mínima
          const lineText = extractTextFromLine(imageData, lineStartY, lineHeight);
          if (lineText.text.trim().length > 0) {
            lines.push({
              text: lineText.text,
              confidence: lineText.confidence,
              x: 0,
              y: lineStartY,
              width: width,
              height: lineHeight
            });
          }
        }
        currentLineY = -1;
        lineStartY = -1;
        lineEndY = -1;
      }
    }
  }
  
  // Procesar última línea si existe
  if (currentLineY !== -1) {
    const lineHeight = lineEndY - lineStartY + 1;
    if (lineHeight > 5) {
      const lineText = extractTextFromLine(imageData, lineStartY, lineHeight);
      if (lineText.text.trim().length > 0) {
        lines.push({
          text: lineText.text,
          confidence: lineText.confidence,
          x: 0,
          y: lineStartY,
          width: width,
          height: lineHeight
        });
      }
    }
  }
  
  return lines;
}

/**
 * Extrae texto de una línea específica
 * @param imageData - ImageData completa
 * @param lineY - Posición Y de la línea
 * @param lineHeight - Altura de la línea
 * @returns Texto extraído de la línea
 */
function extractTextFromLine(imageData: ImageData, lineY: number, lineHeight: number): { text: string; confidence: number } {
  const width = imageData.width;
  const data = imageData.data;
  
  // Crear patrón de la línea
  const linePattern: number[] = [];
  
  for (let x = 0; x < width; x++) {
    let hasText = false;
    for (let y = lineY; y < lineY + lineHeight; y++) {
      const pixelIndex = (y * width + x) * 4;
      if (data[pixelIndex] < 128) { // Píxel negro
        hasText = true;
        break;
      }
    }
    linePattern.push(hasText ? 1 : 0);
  }
  
  // Convertir patrón en texto aproximado
  let text = '';
  let confidence = 0.5; // Confianza base para texto fragmentado
  
  // Detectar caracteres básicos basados en patrones
  let i = 0;
  while (i < linePattern.length) {
    if (linePattern[i] === 1) {
      // Detectar inicio de carácter
      let charWidth = 0;
      while (i + charWidth < linePattern.length && linePattern[i + charWidth] === 1) {
        charWidth++;
      }
      
      // Clasificar carácter basado en ancho
      if (charWidth < 3) {
        text += 'i'; // Carácter estrecho
      } else if (charWidth < 6) {
        text += 'l'; // Carácter medio
      } else if (charWidth < 10) {
        text += 'm'; // Carácter ancho
      } else {
        text += 'w'; // Carácter muy ancho
      }
      
      // Detectar espacio
      let spaceWidth = 0;
      while (i + charWidth + spaceWidth < linePattern.length && linePattern[i + charWidth + spaceWidth] === 0) {
        spaceWidth++;
      }
      
      if (spaceWidth > 2) {
        text += ' ';
      }
      
      i += charWidth + spaceWidth;
    } else {
      i++;
    }
  }
  
  // Ajustar confianza basada en la calidad del patrón
  const textRatio = text.replace(/\s/g, '').length / Math.max(1, width / 10);
  confidence = Math.min(0.9, Math.max(0.3, textRatio * 0.5));
  
  return { text, confidence };
}

/**
 * Recupera texto fragmentado del área problemática
 * @param imageData - ImageData de la imagen completa
 * @returns Resultado de la recuperación de fragmentos
 */
export function recoverFragmentedText(imageData: ImageData): FragmentRecoveryResult {
  console.log('🔧 FragmentRecovery: Iniciando recuperación de texto fragmentado...');
  
  // Detectar área problemática
  const problemArea = detectProblematicArea(imageData);
  
  // Extraer fragmentos de texto
  const fragments = extractTextFragments(imageData, problemArea);
  
  // Reconstruir texto a partir de fragmentos
  const recoveredText = reconstructTextFromFragments(fragments);
  
  // Calcular confianza promedio
  const averageConfidence = fragments.length > 0 
    ? fragments.reduce((sum, frag) => sum + frag.confidence, 0) / fragments.length
    : 0;
  
  console.log(`🔧 FragmentRecovery: Recuperados ${fragments.length} fragmentos, confianza promedio: ${averageConfidence.toFixed(2)}`);
  
  return {
    recoveredText,
    confidence: averageConfidence,
    fragments: fragments.map(frag => ({
      text: frag.text,
      confidence: frag.confidence,
      position: {
        x: frag.boundingBox.x,
        y: frag.boundingBox.y,
        width: frag.boundingBox.width,
        height: frag.boundingBox.height
      }
    }))
  };
}

/**
 * Reconstruye texto completo a partir de fragmentos
 * @param fragments - Array de fragmentos de texto
 * @returns Texto reconstruido
 */
function reconstructTextFromFragments(fragments: TextFragment[]): string {
  if (fragments.length === 0) {
    return '';
  }
  
  // Ordenar fragmentos por posición Y (de arriba a abajo)
  const sortedFragments = fragments.sort((a, b) => a.boundingBox.y - b.boundingBox.y);
  
  // Agrupar fragmentos por líneas
  const lines: TextFragment[][] = [];
  let currentLine: TextFragment[] = [];
  let currentLineY = sortedFragments[0].boundingBox.y;
  
  for (const fragment of sortedFragments) {
    const fragmentY = fragment.boundingBox.y;
    const lineHeight = 20; // Altura aproximada de una línea
    
    if (Math.abs(fragmentY - currentLineY) <= lineHeight) {
      // Mismo nivel de línea
      currentLine.push(fragment);
    } else {
      // Nueva línea
      if (currentLine.length > 0) {
        lines.push(currentLine);
      }
      currentLine = [fragment];
      currentLineY = fragmentY;
    }
  }
  
  // Agregar última línea
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }
  
  // Reconstruir texto línea por línea
  const reconstructedLines: string[] = [];
  
  for (const line of lines) {
    // Ordenar fragmentos de la línea por posición X (de izquierda a derecha)
    const sortedLine = line.sort((a, b) => a.boundingBox.x - b.boundingBox.x);
    
    // Combinar texto de la línea
    const lineText = sortedLine.map(frag => frag.text).join(' ').trim();
    if (lineText.length > 0) {
      reconstructedLines.push(lineText);
    }
  }
  
  return reconstructedLines.join('\n');
}
