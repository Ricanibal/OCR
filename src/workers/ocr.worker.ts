// Worker de OCR usando Tesseract.js con corrección automática de texto, recuperación de fragmentos, reconstrucción de palabras y procesamiento avanzado
// Versión mejorada con sistema completo de corrección ortográfica, reconstrucción de palabras fragmentadas y limpieza avanzada

interface OCRMessage {
  type: 'recognize' | 'cancel';
  payload?: {
    image: ImageBitmap | Blob | URL;
    lang: 'spa';
  };
}

interface OCRResponse {
  type: 'progress' | 'done' | 'error';
  progress?: number;
  status?: string;
  text?: string;
  correctedText?: string;
  recoveredText?: string;
  reconstructedText?: string;
  advancedText?: string;
  confidence?: number;
  error?: string;
}

// Variables globales del worker
let worker: any = null;
let isInitialized = false;
let isProcessing = false;
let progressInterval: number | null = null;

// Función para inicializar Tesseract
async function initTesseractWorker(): Promise<void> {
  if (isInitialized) return;

  try {
    console.log('Worker: Iniciando Tesseract.js...');
    
    // Importación dinámica de tesseract.js
    const { createWorker } = await import('tesseract.js');
    console.log('Worker: Tesseract.js importado correctamente');
    
    // Crear worker con configuración básica
    worker = await createWorker('spa', 1, {
      logger: (m: any) => {
        console.log('Worker: Logger:', m);
        if (m.status === 'recognizing text' || m.status === 'loading language traineddata') {
          const progress = Math.round(m.progress * 100);
          self.postMessage({
            type: 'progress',
            progress,
            status: m.status
          } as OCRResponse);
        }
      }
    });

    console.log('Worker: Worker Tesseract creado');
    
    // Cargar idioma español
    await worker.loadLanguage('spa');
    console.log('Worker: Idioma español cargado');
    
    await worker.initialize('spa');
    console.log('Worker: Worker inicializado');
    
    isInitialized = true;
    console.log('Worker: Inicialización completada');
    
  } catch (error) {
    console.error('Worker: Error inicializando:', error);
    throw new Error(`Error inicializando worker OCR: ${error}`);
  }
}

// Función para recuperar texto fragmentado del área problemática
async function recoverFragmentedText(image: ImageBitmap | Blob | URL): Promise<string> {
  console.log('🔧 FragmentRecovery: Iniciando recuperación de fragmentos...');
  
  try {
    // Convertir imagen a ImageData para análisis
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      throw new Error('Canvas context not available');
    }
    
    // Cargar imagen en canvas
    if (image instanceof ImageBitmap) {
      canvas.width = image.width;
      canvas.height = image.height;
      ctx.drawImage(image, 0, 0);
    } else {
      // Para Blob o URL, crear Image element
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = image instanceof Blob ? URL.createObjectURL(image) : image.toString();
      });
      
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
    }
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    // Detectar área problemática (último 25% de la página)
    const height = imageData.height;
    const problemAreaHeight = Math.floor(height * 0.25);
    const problemAreaY = height - problemAreaHeight;
    
    const problemArea = {
      x: 0,
      y: problemAreaY,
      width: imageData.width,
      height: problemAreaHeight
    };
    
    console.log(`🔧 FragmentRecovery: Procesando área problemática: (${problemArea.x}, ${problemArea.y}) ${problemArea.width}x${problemArea.height}`);
    
    // Crear ImageData para el área problemática
    const problemImageData = new ImageData(problemArea.width, problemArea.height);
    const sourceData = imageData.data;
    const targetData = problemImageData.data;
    
    for (let py = 0; py < problemArea.height; py++) {
      for (let px = 0; px < problemArea.width; px++) {
        const sourceIndex = ((problemArea.y + py) * imageData.width + (problemArea.x + px)) * 4;
        const targetIndex = (py * problemArea.width + px) * 4;
        
        if (sourceIndex >= 0 && sourceIndex < sourceData.length - 3) {
          targetData[targetIndex] = sourceData[sourceIndex];
          targetData[targetIndex + 1] = sourceData[sourceIndex + 1];
          targetData[targetIndex + 2] = sourceData[sourceIndex + 2];
          targetData[targetIndex + 3] = sourceData[sourceIndex + 3];
        }
      }
    }
    
    // Aplicar procesamiento específico para área problemática
    const processedData = processProblematicArea(problemImageData);
    
    // Crear canvas para el área procesada
    const processedCanvas = document.createElement('canvas');
    const processedCtx = processedCanvas.getContext('2d');
    
    if (!processedCtx) {
      throw new Error('Processed canvas context not available');
    }
    
    processedCanvas.width = processedData.width;
    processedCanvas.height = processedData.height;
    processedCtx.putImageData(processedData, 0, 0);
    
    // Intentar OCR en el área procesada
    const recoveryResult = await worker.recognize(processedCanvas);
    
    console.log('🔧 FragmentRecovery: Recuperación completada');
    return recoveryResult.data.text;
    
  } catch (error) {
    console.error('🔧 FragmentRecovery: Error en recuperación:', error);
    return '';
  }
}

// Función para procesar área problemática con técnicas específicas
function processProblematicArea(imageData: ImageData): ImageData {
  const newData = new ImageData(imageData.width, imageData.height);
  const sourceData = imageData.data;
  const targetData = newData.data;
  
  // Aplicar procesamiento específico para áreas problemáticas
  
  // 1. Corrección de brillo agresiva
  for (let i = 0; i < sourceData.length; i += 4) {
    const gray = (sourceData[i] + sourceData[i + 1] + sourceData[i + 2]) / 3;
    const enhanced = Math.min(255, gray * 2.0); // Aumentar brillo agresivamente
    
    targetData[i] = enhanced;
    targetData[i + 1] = enhanced;
    targetData[i + 2] = enhanced;
    targetData[i + 3] = sourceData[i + 3];
  }
  
  // 2. Aplicar desenfoque gaussiano para conectar fragmentos
  const blurred = applyGaussianBlurForFragments(newData, 2);
  
  // 3. Umbralización adaptativa más agresiva
  const thresholded = applyAggressiveThresholdForFragments(blurred);
  
  return thresholded;
}

// Función para aplicar desenfoque gaussiano específico para fragmentos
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

// Función para aplicar umbralización adaptativa agresiva para fragmentos
function applyAggressiveThresholdForFragments(imageData: ImageData): ImageData {
  const newData = new ImageData(imageData.width, imageData.height);
  const sourceData = imageData.data;
  const targetData = newData.data;
  
  const width = imageData.width;
  const height = imageData.height;
  const blockSize = 15;
  const C = 25; // Constante muy alta para mejor separación
  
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
      
      // Umbralización adaptativa muy agresiva para fragmentos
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

// Función para procesamiento avanzado de texto (versión simplificada para worker)
function processAdvancedText(text: string): string {
  console.log('🚀 AdvancedProcessor: Iniciando procesamiento avanzado...');
  
  let processed = text;
  
  // Paso 1: Limpiar caracteres extraños
  const strangePatterns = [
    // Caracteres de interfaz que aparecen en fotos
    { pattern: /pe\s+SEE\s+His\s*\+\s*M0\s*:\s*4\s*—\s*e\s*/gi, replacement: '' },
    { pattern: /L\s*\.\s*\|\s*—\.\s*/gi, replacement: '' },
    { pattern: /A\s*\.\s*AA\s*/gi, replacement: '' },
    { pattern: /3\s+y\s*"a\s+EEC\s*\|\s*/gi, replacement: '' },
    { pattern: /=-/g, replacement: '' },
    { pattern: /[|+=\-~`]/g, replacement: '' }, // Caracteres extraños
    { pattern: /[^a-zA-ZáéíóúñüÁÉÍÓÚÑÜ0-9\s.,;:!?¿¡()""''—\-]/g, replacement: '' }, // Solo caracteres válidos
  ];
  
  for (const { pattern, replacement } of strangePatterns) {
    processed = processed.replace(pattern, replacement);
  }
  
  // Paso 2: Corregir fragmentación específica
  const fragmentationPatterns = [
    { pattern: /\besenci\s*\|\s*/gi, replacement: 'esencial' },
    { pattern: /\bcontes\s+ad:\s*/gi, replacement: 'contestada' },
    { pattern: /\be\s+momento\b/gi, replacement: 'el momento' },
    { pattern: /\bside\b/gi, replacement: 'sido' },
    { pattern: /\bCuar\s+do\b/gi, replacement: 'Cuando' },
    { pattern: /\btodo:\s*/gi, replacement: 'todos' },
    { pattern: /\bhacemo:\s*/gi, replacement: 'hacemos' },
    { pattern: /\bpo\s+demo:\s*/gi, replacement: 'podemos' },
    { pattern: /\bTen:\s*/gi, replacement: 'Tengo' },
    { pattern: /\blo\s+qu\s+T\s+es\b/gi, replacement: 'lo que es' },
    { pattern: /\bper-\s*manece\b/gi, replacement: 'permanece' },
    { pattern: /\bllegamosa\s*\|\s*producir\b/gi, replacement: 'llegamos a producir' },
    { pattern: /\bhom-=-bre\b/gi, replacement: 'hombre' },
    { pattern: /\bll:\s*ma\b/gi, replacement: 'llama' },
    { pattern: /\bde\s*-\s*espiri\s*tus\s*»—\s*/gi, replacement: 'de «espíritus»—' },
    { pattern: /\bEero,\s*/gi, replacement: 'Pero,' },
    
    // Correcciones adicionales específicas
    { pattern: /\bman\s+ne\b/gi, replacement: 'mantener' },
    { pattern: /\bcon\s+ocer\b/gi, replacement: 'conocer' },
    { pattern: /\bha\s+cer\b/gi, replacement: 'hacer' },
    { pattern: /\bde\s+cir\b/gi, replacement: 'decir' },
    { pattern: /\bte\s+ner\b/gi, replacement: 'tener' },
    { pattern: /\bve\s+nir\b/gi, replacement: 'venir' },
    { pattern: /\bpo\s+der\b/gi, replacement: 'poder' },
    { pattern: /\bque\s+rer\b/gi, replacement: 'querer' },
    { pattern: /\bsa\s+ber\b/gi, replacement: 'saber' },
    { pattern: /\bta\s+mbien\b/gi, replacement: 'también' },
    { pattern: /\bta\s+mpoco\b/gi, replacement: 'tampoco' },
    { pattern: /\bsi\s+empre\b/gi, replacement: 'siempre' },
    { pattern: /\bnu\s+nca\b/gi, replacement: 'nunca' },
    { pattern: /\bmi\s+entras\b/gi, replacement: 'mientras' },
    { pattern: /\bdu\s+rante\b/gi, replacement: 'durante' },
    { pattern: /\ban\s+tes\b/gi, replacement: 'antes' },
    { pattern: /\bde\s+spues\b/gi, replacement: 'después' },
    { pattern: /\ben\s+tonces\b/gi, replacement: 'entonces' },
    { pattern: /\bad\s+emas\b/gi, replacement: 'además' },
    { pattern: /\bin\s+cluso\b/gi, replacement: 'incluso' },
    { pattern: /\bau\s+nque\b/gi, replacement: 'aunque' },
    { pattern: /\bha\s+cia\b/gi, replacement: 'hacia' },
    { pattern: /\bso\s+bre\b/gi, replacement: 'sobre' },
    { pattern: /\ben\s+tre\b/gi, replacement: 'entre' },
    { pattern: /\ba\s+quí\b/gi, replacement: 'aquí' },
    { pattern: /\bal\s+lí\b/gi, replacement: 'allí' },
    { pattern: /\bah\s+ora\b/gi, replacement: 'ahora' },
    { pattern: /\bma\s+ñana\b/gi, replacement: 'mañana' },
  ];
  
  for (const { pattern, replacement } of fragmentationPatterns) {
    processed = processed.replace(pattern, replacement);
  }
  
  // Paso 3: Corregir espaciado y puntuación
  const spacingPatterns = [
    { pattern: /\s*([.,;:!?¿¡])\s*/g, replacement: '$1 ' },
    { pattern: /\s*([""''—])\s*/g, replacement: '$1' },
    { pattern: /([.!?])\s*([A-ZÁÉÍÓÚÑÜ])/g, replacement: '$1 $2' },
    { pattern: /"\s*([^"]*)\s*"/g, replacement: '"$1"' },
    { pattern: /'\s*([^']*)\s*'/g, replacement: "'$1'" },
    { pattern: /\s*—\s*/g, replacement: ' — ' },
    { pattern: /\s*-\s*/g, replacement: '-' },
    { pattern: /\s{2,}/g, replacement: ' ' },
    { pattern: /^\s+|\s+$/g, replacement: '' },
  ];
  
  for (const { pattern, replacement } of spacingPatterns) {
    processed = processed.replace(pattern, replacement);
  }
  
  console.log('🚀 AdvancedProcessor: Procesamiento avanzado completado');
  return processed;
}

// Función para corregir texto OCR (versión simplificada para worker)
function correctOCRText(text: string): string {
  console.log('Worker: Aplicando correcciones OCR básicas...');
  
  let corrected = text;
  
  // Correcciones básicas de OCR
  const corrections = [
    // Números mal reconocidos como letras
    [/0/g, 'O'], [/1/g, 'I'], [/2/g, 'Z'], [/3/g, 'E'], [/4/g, 'A'],
    [/5/g, 'S'], [/6/g, 'G'], [/7/g, 'T'], [/8/g, 'B'], [/9/g, 'g'],
    
    // Caracteres mal reconocidos
    [/rn/g, 'm'], [/cl/g, 'd'], [/ii/g, 'n'], [/vv/g, 'w'], [/nn/g, 'm'],
    [/oo/g, 'o'], [/aa/g, 'a'], [/ee/g, 'e'], [/ll/g, 'l'], [/rr/g, 'r'],
    
    // Palabras comunes mal reconocidas
    [/\bel\b/g, 'el'], [/\bla\b/g, 'la'], [/\blos\b/g, 'los'], [/\blas\b/g, 'las'],
    [/\bde\b/g, 'de'], [/\bdel\b/g, 'del'], [/\bal\b/g, 'al'], [/\bpor\b/g, 'por'],
    [/\bpara\b/g, 'para'], [/\bcon\b/g, 'con'], [/\bsin\b/g, 'sin'], [/\bque\b/g, 'que'],
    [/\bmuy\b/g, 'muy'], [/\bmás\b/g, 'más'], [/\bmenos\b/g, 'menos'], [/\btodo\b/g, 'todo'],
    
    // Limpiar espacios extra
    [/\s+/g, ' '], [/\s+([.!?])/g, '$1'], [/([.!?])\s*([A-Z])/g, '$1 $2']
  ];
  
  // Aplicar correcciones
  for (const [pattern, replacement] of corrections) {
    corrected = corrected.replace(pattern, replacement as string);
  }
  
  // Limpiar espacios extra
  corrected = corrected.trim();
  
  console.log('Worker: Correcciones básicas aplicadas');
  return corrected;
}

// Función para reconstruir palabras fragmentadas (versión simplificada para worker)
function reconstructFragmentedWords(text: string): string {
  console.log('🔧 WordReconstructor: Reconstruyendo palabras fragmentadas...');
  
  let corrected = text;
  
  // Patrones comunes de fragmentación que se pueden corregir directamente
  const spacePatterns = [
    // Palabras que comúnmente se fragmentan
    { pattern: /\bman\s+ne\b/gi, replacement: 'mantener' },
    { pattern: /\bcon\s+ocer\b/gi, replacement: 'conocer' },
    { pattern: /\bha\s+cer\b/gi, replacement: 'hacer' },
    { pattern: /\bde\s+cir\b/gi, replacement: 'decir' },
    { pattern: /\bte\s+ner\b/gi, replacement: 'tener' },
    { pattern: /\bve\s+nir\b/gi, replacement: 'venir' },
    { pattern: /\bpo\s+der\b/gi, replacement: 'poder' },
    { pattern: /\bque\s+rer\b/gi, replacement: 'querer' },
    { pattern: /\bsa\s+ber\b/gi, replacement: 'saber' },
    { pattern: /\bta\s+mbien\b/gi, replacement: 'también' },
    { pattern: /\bta\s+mpoco\b/gi, replacement: 'tampoco' },
    { pattern: /\bsi\s+empre\b/gi, replacement: 'siempre' },
    { pattern: /\bnu\s+nca\b/gi, replacement: 'nunca' },
    { pattern: /\bmi\s+entras\b/gi, replacement: 'mientras' },
    { pattern: /\bdu\s+rante\b/gi, replacement: 'durante' },
    { pattern: /\ban\s+tes\b/gi, replacement: 'antes' },
    { pattern: /\bde\s+spues\b/gi, replacement: 'después' },
    { pattern: /\ben\s+tonces\b/gi, replacement: 'entonces' },
    { pattern: /\bad\s+emas\b/gi, replacement: 'además' },
    { pattern: /\bin\s+cluso\b/gi, replacement: 'incluso' },
    { pattern: /\bau\s+nque\b/gi, replacement: 'aunque' },
    { pattern: /\bha\s+cia\b/gi, replacement: 'hacia' },
    { pattern: /\bso\s+bre\b/gi, replacement: 'sobre' },
    { pattern: /\ben\s+tre\b/gi, replacement: 'entre' },
    { pattern: /\ba\s+quí\b/gi, replacement: 'aquí' },
    { pattern: /\bal\s+lí\b/gi, replacement: 'allí' },
    { pattern: /\bah\s+ora\b/gi, replacement: 'ahora' },
    { pattern: /\bma\s+ñana\b/gi, replacement: 'mañana' },
    
    // Patrones más complejos
    { pattern: /\bcon\s+o\s+ci\s+mien\s+to\b/gi, replacement: 'conocimiento' },
    { pattern: /\bman\s+te\s+nimien\s+to\b/gi, replacement: 'mantenimiento' },
    { pattern: /\bapren\s+dizaje\b/gi, replacement: 'aprendizaje' },
    { pattern: /\bense\s+ñanza\b/gi, replacement: 'enseñanza' },
    { pattern: /\bedu\s+cación\b/gi, replacement: 'educación' },
    { pattern: /\binves\s+tigación\b/gi, replacement: 'investigación' },
    { pattern: /\bdesa\s+rrollo\b/gi, replacement: 'desarrollo' },
    { pattern: /\binnova\s+ción\b/gi, replacement: 'innovación' },
    { pattern: /\btecnolo\s+gía\b/gi, replacement: 'tecnología' },
    { pattern: /\bcomuni\s+cación\b/gi, replacement: 'comunicación' },
    { pattern: /\binforma\s+ción\b/gi, replacement: 'información' },
    { pattern: /\bconclu\s+sión\b/gi, replacement: 'conclusión' },
    { pattern: /\brecomen\s+dación\b/gi, replacement: 'recomendación' },
    { pattern: /\bsugeren\s+cia\b/gi, replacement: 'sugerencia' },
    { pattern: /\bpropues\s+ta\b/gi, replacement: 'propuesta' },
    
    // Patrones adicionales comunes
    { pattern: /\bpen\s+sa\s+mien\s+to\b/gi, replacement: 'pensamiento' },
    { pattern: /\brefle\s+xión\b/gi, replacement: 'reflexión' },
    { pattern: /\bfilo\s+sofía\b/gi, replacement: 'filosofía' },
    { pattern: /\bli\s+ber\s+tad\b/gi, replacement: 'libertad' },
    { pattern: /\bjus\s+ti\s+cia\b/gi, replacement: 'justicia' },
    { pattern: /\bdig\s+ni\s+dad\b/gi, replacement: 'dignidad' },
    { pattern: /\bver\s+dad\b/gi, replacement: 'verdad' },
    { pattern: /\brea\s+li\s+dad\b/gi, replacement: 'realidad' },
    { pattern: /\bexis\s+ten\s+cia\b/gi, replacement: 'existencia' },
    { pattern: /\bso\s+cie\s+dad\b/gi, replacement: 'sociedad' },
    { pattern: /\bco\s+mu\s+ni\s+dad\b/gi, replacement: 'comunidad' },
    { pattern: /\bin\s+di\s+vi\s+duo\b/gi, replacement: 'individuo' },
    { pattern: /\bna\s+tu\s+ra\s+le\s+za\b/gi, replacement: 'naturaleza' },
    { pattern: /\buni\s+ver\s+so\b/gi, replacement: 'universo' },
    
    // Verbos comunes fragmentados
    { pattern: /\bcom\s+pre\s+nder\b/gi, replacement: 'comprender' },
    { pattern: /\ben\s+ten\s+der\b/gi, replacement: 'entender' },
    { pattern: /\bex\s+pli\s+car\b/gi, replacement: 'explicar' },
    { pattern: /\bdes\s+cri\s+bir\b/gi, replacement: 'describir' },
    { pattern: /\ban\s+a\s+li\s+zar\b/gi, replacement: 'analizar' },
    { pattern: /\bes\s+tu\s+di\s+ar\b/gi, replacement: 'estudiar' },
    { pattern: /\bob\s+ser\s+var\b/gi, replacement: 'observar' },
    { pattern: /\bper\s+ci\s+bir\b/gi, replacement: 'percibir' },
    { pattern: /\bex\s+pe\s+ri\s+men\s+tar\b/gi, replacement: 'experimentar' },
    { pattern: /\btrans\s+for\s+mar\b/gi, replacement: 'transformar' },
    { pattern: /\bme\s+jo\s+rar\b/gi, replacement: 'mejorar' },
    { pattern: /\bcre\s+ar\b/gi, replacement: 'crear' },
    { pattern: /\bpro\s+du\s+cir\b/gi, replacement: 'producir' },
    { pattern: /\bge\s+ne\s+rar\b/gi, replacement: 'generar' }
  ];
  
  // Aplicar correcciones de patrones
  for (const { pattern, replacement } of spacePatterns) {
    corrected = corrected.replace(pattern, replacement);
  }
  
  console.log('🔧 WordReconstructor: Reconstrucción de palabras completada');
  return corrected;
}

// Función para reconocer texto con corrección automática, recuperación de fragmentos, reconstrucción de palabras y procesamiento avanzado
async function recognizeText(image: ImageBitmap | Blob | URL): Promise<void> {
  if (!isInitialized) {
    await initTesseractWorker();
  }

  if (isProcessing) {
    throw new Error('Ya hay una operación OCR en progreso');
  }

  isProcessing = true;
  console.log('Worker: Iniciando reconocimiento con corrección y recuperación de fragmentos...');

  try {
    // Enviar progreso inicial
    self.postMessage({
      type: 'progress',
      progress: 0,
      status: 'Iniciando reconocimiento...'
    } as OCRResponse);

    // Realizar reconocimiento OCR principal
    console.log('Worker: Llamando a worker.recognize...');
    const result = await worker.recognize(image);
    console.log('Worker: Reconocimiento principal completado:', result);

    // Aplicar correcciones básicas al texto principal
    const originalText = result.data.text;
    
    console.log('Worker: Texto original:', originalText.substring(0, 100) + '...');

    // Enviar progreso de recuperación de fragmentos
    self.postMessage({
      type: 'progress',
      progress: 80,
      status: 'Recuperando texto fragmentado...'
    } as OCRResponse);

    // Intentar recuperar texto del área problemática
    const recoveredText = await recoverFragmentedText(image);
    console.log('Worker: Texto recuperado:', recoveredText.substring(0, 100) + '...');

    // Combinar texto principal con texto recuperado
    let combinedText = originalText;
    if (recoveredText.trim().length > 0) {
      combinedText += '\n\n' + recoveredText;
    }

    // Aplicar correcciones básicas de OCR
    const correctedText = correctOCRText(combinedText);
    console.log('Worker: Texto corregido:', correctedText.substring(0, 100) + '...');

    // Enviar progreso de reconstrucción de palabras
    self.postMessage({
      type: 'progress',
      progress: 90,
      status: 'Reconstruyendo palabras fragmentadas...'
    } as OCRResponse);

    // Reconstruir palabras fragmentadas
    const reconstructedText = reconstructFragmentedWords(correctedText);
    console.log('Worker: Texto reconstruido:', reconstructedText.substring(0, 100) + '...');

    // Enviar progreso de procesamiento avanzado
    self.postMessage({
      type: 'progress',
      progress: 95,
      status: 'Aplicando procesamiento avanzado...'
    } as OCRResponse);

    // Aplicar procesamiento avanzado final
    const advancedText = processAdvancedText(reconstructedText);
    console.log('Worker: Texto avanzado:', advancedText.substring(0, 100) + '...');

    console.log('Worker: Texto final procesado:', advancedText.substring(0, 200) + '...');

    // Enviar resultado final con texto corregido, recuperado, reconstruido y avanzado
    self.postMessage({
      type: 'done',
      text: originalText,
      correctedText: correctedText,
      recoveredText: recoveredText,
      reconstructedText: reconstructedText,
      advancedText: advancedText,
      confidence: result.data.confidence
    } as OCRResponse);

  } catch (error) {
    console.error('Worker: Error en reconocimiento:', error);
    
    self.postMessage({
      type: 'error',
      error: error instanceof Error ? error.message : 'Error desconocido en reconocimiento'
    } as OCRResponse);
  } finally {
    isProcessing = false;
  }
}

// Función para cancelar
function cancelRecognition(): void {
  console.log('Worker: Cancelando reconocimiento...');
  
  if (isProcessing) {
    isProcessing = false;
    
    if (progressInterval) {
      clearInterval(progressInterval);
      progressInterval = null;
    }

    // Intentar cancelar el worker si es posible
    if (worker && typeof worker.terminate === 'function') {
      worker.terminate();
      isInitialized = false;
      worker = null;
    }
  }
}

// Manejo de mensajes del worker
self.onmessage = async (event: MessageEvent<OCRMessage>) => {
  const { type, payload } = event.data;
  console.log('Worker: Mensaje recibido:', type, payload);

  try {
    switch (type) {
      case 'recognize':
        if (!payload) {
          throw new Error('Payload requerido para reconocimiento');
        }
        await recognizeText(payload.image);
        break;

      case 'cancel':
        cancelRecognition();
        break;

      default:
        throw new Error(`Tipo de mensaje desconocido: ${type}`);
    }
  } catch (error) {
    console.error('Worker: Error manejando mensaje:', error);
    self.postMessage({
      type: 'error',
      error: error instanceof Error ? error.message : 'Error desconocido'
    } as OCRResponse);
  }
};

// Limpiar recursos al cerrar
self.addEventListener('beforeunload', () => {
  console.log('Worker: Limpiando recursos...');
  cancelRecognition();
});

console.log('Worker: OCR Worker cargado correctamente');
