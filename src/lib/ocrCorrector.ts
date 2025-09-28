// Sistema de corrección ortográfica y mejora de texto para OCR
// Específicamente diseñado para corregir errores comunes de OCR en español

interface CorrectionResult {
  originalText: string;
  correctedText: string;
  corrections: Array<{
    original: string;
    corrected: string;
    confidence: number;
    position: number;
  }>;
  confidence: number;
}

interface WordCorrection {
  word: string;
  suggestions: string[];
  confidence: number;
}

// Diccionario de palabras comunes en español con variaciones comunes de OCR
const SPANISH_DICTIONARY = new Set([
  // Palabras básicas
  'el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'es', 'se', 'no', 'te', 'lo', 'le', 'da', 'su', 'por', 'son', 'con', 'para', 'al', 'del', 'los', 'las', 'una', 'uno',
  'me', 'mi', 'tu', 'sus', 'nuestro', 'nuestra', 'nuestros', 'nuestras', 'vuestro', 'vuestra', 'vuestros', 'vuestras',
  'este', 'esta', 'estos', 'estas', 'ese', 'esa', 'esos', 'esas', 'aquel', 'aquella', 'aquellos', 'aquellas',
  'yo', 'tú', 'él', 'ella', 'nosotros', 'nosotras', 'vosotros', 'vosotras', 'ellos', 'ellas',
  'muy', 'más', 'menos', 'mucho', 'muchos', 'muchas', 'poco', 'pocos', 'pocas', 'todo', 'todos', 'todas',
  'como', 'cuando', 'donde', 'porque', 'si', 'aunque', 'pero', 'sin', 'hasta', 'desde', 'hacia', 'sobre', 'bajo', 'entre',
  'también', 'tampoco', 'solo', 'sólo', 'incluso', 'además', 'asimismo', 'igualmente', 'mientras', 'durante', 'antes', 'después',
  'aquí', 'allí', 'ahí', 'entonces', 'ahora', 'hoy', 'ayer', 'mañana', 'siempre', 'nunca', 'jamás', 'aún', 'todavía',
  'ser', 'estar', 'haber', 'tener', 'hacer', 'decir', 'ir', 'venir', 'ver', 'saber', 'poder', 'querer', 'deber',
  
  // Palabras comunes que el OCR suele confundir
  'mundo', 'vida', 'tiempo', 'persona', 'hombre', 'mujer', 'niño', 'niña', 'familia', 'casa', 'trabajo', 'estudio',
  'libro', 'texto', 'palabra', 'frase', 'oración', 'párrafo', 'capítulo', 'página', 'línea', 'letra', 'carácter',
  'pensamiento', 'idea', 'concepto', 'significado', 'sentido', 'razón', 'lógica', 'verdad', 'realidad', 'hecho',
  'historia', 'pasado', 'presente', 'futuro', 'momento', 'instante', 'segundo', 'minuto', 'hora', 'día', 'semana', 'mes', 'año',
  'lugar', 'sitio', 'posición', 'ubicación', 'dirección', 'camino', 'ruta', 'viaje', 'movimiento', 'acción',
  'problema', 'solución', 'respuesta', 'pregunta', 'duda', 'certeza', 'confianza', 'esperanza', 'miedo', 'alegría',
  'amor', 'odio', 'paz', 'guerra', 'libertad', 'justicia', 'derecho', 'deber', 'responsabilidad', 'compromiso',
  'sociedad', 'comunidad', 'grupo', 'equipo', 'organización', 'institución', 'gobierno', 'estado', 'país', 'nación',
  'cultura', 'tradición', 'costumbre', 'hábito', 'práctica', 'método', 'técnica', 'proceso', 'sistema', 'estructura',
  'desarrollo', 'crecimiento', 'evolución', 'cambio', 'transformación', 'mejora', 'progreso', 'avance', 'innovación',
  'conocimiento', 'información', 'dato', 'conocimiento', 'sabiduría', 'experiencia', 'aprendizaje', 'enseñanza', 'educación',
  'ciencia', 'tecnología', 'investigación', 'descubrimiento', 'invención', 'creación', 'producción', 'fabricación',
  'arte', 'música', 'literatura', 'poesía', 'novela', 'cuento', 'historia', 'biografía', 'autobiografía', 'memoria',
  'naturaleza', 'medio', 'ambiente', 'ecosistema', 'biodiversidad', 'conservación', 'protección', 'cuidado',
  'salud', 'enfermedad', 'tratamiento', 'cura', 'medicina', 'doctor', 'médico', 'paciente', 'hospital', 'clínica',
  'economía', 'dinero', 'dinero', 'precio', 'costo', 'valor', 'ganancia', 'pérdida', 'inversión', 'ahorro',
  'comunicación', 'conversación', 'diálogo', 'debate', 'discusión', 'argumento', 'opinión', 'punto', 'vista',
  'relación', 'conexión', 'vínculo', 'enlace', 'unión', 'separación', 'división', 'parte', 'todo', 'completo',
  'principio', 'inicio', 'comienzo', 'final', 'terminación', 'conclusión', 'resultado', 'consecuencia', 'efecto',
  'causa', 'motivo', 'razón', 'explicación', 'descripción', 'definición', 'característica', 'propiedad', 'cualidad',
  'cantidad', 'número', 'medida', 'tamaño', 'dimension', 'peso', 'altura', 'ancho', 'largo', 'profundidad',
  'color', 'forma', 'figura', 'imagen', 'foto', 'fotografía', 'dibujo', 'pintura', 'cuadro', 'retrato',
  'sonido', 'ruido', 'silencio', 'música', 'canción', 'melodía', 'ritmo', 'tono', 'volumen', 'intensidad',
  'sabor', 'gusto', 'olor', 'aroma', 'perfume', 'fragancia', 'textura', 'tacto', 'sensación', 'sentimiento',
  'emoción', 'estado', 'ánimo', 'humor', 'personalidad', 'carácter', 'temperamento', 'comportamiento', 'actitud',
  'gesto', 'movimiento', 'acción', 'reacción', 'respuesta', 'comportamiento', 'conducta', 'manera', 'forma', 'modo'
]);

// Mapeo de errores comunes de OCR en español
const OCR_ERROR_MAPPINGS = new Map([
  // Confusiones de caracteres similares
  ['0', 'O'], ['1', 'I'], ['2', 'Z'], ['3', 'E'], ['4', 'A'], ['5', 'S'], ['6', 'G'], ['7', 'T'], ['8', 'B'], ['9', 'g'],
  ['rn', 'm'], ['cl', 'd'], ['ii', 'n'], ['vv', 'w'], ['nn', 'm'], ['oo', 'o'], ['aa', 'a'], ['ee', 'e'],
  ['ll', 'l'], ['rr', 'r'], ['ss', 's'], ['tt', 't'], ['cc', 'c'], ['pp', 'p'], ['bb', 'b'], ['dd', 'd'],
  ['ff', 'f'], ['gg', 'g'], ['hh', 'h'], ['jj', 'j'], ['kk', 'k'], ['mm', 'm'], ['nn', 'n'], ['qq', 'q'],
  ['uu', 'u'], ['vv', 'v'], ['ww', 'w'], ['xx', 'x'], ['yy', 'y'], ['zz', 'z'],
  
  // Confusiones específicas del español
  ['ñ', 'n'], ['á', 'a'], ['é', 'e'], ['í', 'i'], ['ó', 'o'], ['ú', 'u'],
  ['ü', 'u'], ['ç', 'c'], ['¿', '?'], ['¡', '!'], ['«', '"'], ['»', '"'],
  
  // Palabras comunes mal reconocidas
  ['que', 'que'], ['qué', 'que'], ['por', 'por'], ['para', 'para'], ['con', 'con'], ['sin', 'sin'],
  ['del', 'del'], ['al', 'al'], ['de', 'de'], ['la', 'la'], ['el', 'el'], ['en', 'en'], ['un', 'un'], ['una', 'una'],
  ['los', 'los'], ['las', 'las'], ['les', 'les'], ['nos', 'nos'], ['vos', 'vos'], ['sus', 'sus'],
  ['este', 'este'], ['esta', 'esta'], ['esto', 'esto'], ['estos', 'estos'], ['estas', 'estas'],
  ['ese', 'ese'], ['esa', 'esa'], ['eso', 'eso'], ['esos', 'esos'], ['esas', 'esas'],
  ['aquel', 'aquel'], ['aquella', 'aquella'], ['aquello', 'aquello'], ['aquellos', 'aquellos'], ['aquellas', 'aquellas'],
  ['muy', 'muy'], ['más', 'más'], ['menos', 'menos'], ['mucho', 'mucho'], ['muchos', 'muchos'], ['muchas', 'muchas'],
  ['poco', 'poco'], ['pocos', 'pocos'], ['pocas', 'pocas'], ['todo', 'todo'], ['todos', 'todos'], ['todas', 'todas'],
  ['como', 'como'], ['cuando', 'cuando'], ['donde', 'donde'], ['porque', 'porque'], ['si', 'si'], ['aunque', 'aunque'],
  ['pero', 'pero'], ['sin', 'sin'], ['hasta', 'hasta'], ['desde', 'desde'], ['hacia', 'hacia'], ['sobre', 'sobre'],
  ['bajo', 'bajo'], ['entre', 'entre'], ['también', 'también'], ['tampoco', 'tampoco'], ['solo', 'solo'], ['sólo', 'solo'],
  ['incluso', 'incluso'], ['además', 'además'], ['asimismo', 'asimismo'], ['igualmente', 'igualmente'],
  ['mientras', 'mientras'], ['durante', 'durante'], ['antes', 'antes'], ['después', 'después'],
  ['aquí', 'aquí'], ['allí', 'allí'], ['ahí', 'ahí'], ['entonces', 'entonces'], ['ahora', 'ahora'],
  ['hoy', 'hoy'], ['ayer', 'ayer'], ['mañana', 'mañana'], ['siempre', 'siempre'], ['nunca', 'nunca'],
  ['jamás', 'jamás'], ['aún', 'aún'], ['todavía', 'todavía']
]);

/**
 * Calcula la distancia de Levenshtein entre dos palabras
 * @param word1 - Primera palabra
 * @param word2 - Segunda palabra
 * @returns Distancia de Levenshtein
 */
function levenshteinDistance(word1: string, word2: string): number {
  const matrix = Array(word2.length + 1).fill(null).map(() => Array(word1.length + 1).fill(null));
  
  for (let i = 0; i <= word1.length; i++) {
    matrix[0][i] = i;
  }
  
  for (let j = 0; j <= word2.length; j++) {
    matrix[j][0] = j;
  }
  
  for (let j = 1; j <= word2.length; j++) {
    for (let i = 1; i <= word1.length; i++) {
      const indicator = word1[i - 1] === word2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,     // deletion
        matrix[j - 1][i] + 1,     // insertion
        matrix[j - 1][i - 1] + indicator // substitution
      );
    }
  }
  
  return matrix[word2.length][word1.length];
}

/**
 * Encuentra sugerencias para una palabra basada en el diccionario
 * @param word - Palabra a corregir
 * @param maxSuggestions - Máximo número de sugerencias
 * @returns Array de sugerencias con confianza
 */
function findSuggestions(word: string, maxSuggestions: number = 5): WordCorrection {
  const suggestions: Array<{ word: string; distance: number }> = [];
  
  // Buscar en el diccionario
  for (const dictWord of SPANISH_DICTIONARY) {
    const distance = levenshteinDistance(word.toLowerCase(), dictWord.toLowerCase());
    
    // Solo considerar palabras con distancia pequeña
    if (distance <= Math.min(3, Math.floor(word.length / 2))) {
      suggestions.push({ word: dictWord, distance });
    }
  }
  
  // Ordenar por distancia y tomar las mejores
  suggestions.sort((a, b) => a.distance - b.distance);
  const topSuggestions = suggestions.slice(0, maxSuggestions);
  
  // Calcular confianza basada en la distancia
  const confidence = topSuggestions.length > 0 ? 
    Math.max(0, 1 - (topSuggestions[0].distance / Math.max(word.length, 3))) : 0;
  
  return {
    word,
    suggestions: topSuggestions.map(s => s.word),
    confidence
  };
}

/**
 * Aplica correcciones específicas de OCR
 * @param word - Palabra a corregir
 * @returns Palabra corregida
 */
function applyOCRSpecificCorrections(word: string): string {
  let corrected = word;
  
  // Aplicar mapeos específicos de OCR
  for (const [error, correction] of OCR_ERROR_MAPPINGS) {
    corrected = corrected.replace(new RegExp(error, 'g'), correction);
  }
  
  // Correcciones específicas para errores comunes
  corrected = corrected
    .replace(/[0-9]/g, (match) => {
      const digitMap: { [key: string]: string } = {
        '0': 'O', '1': 'I', '2': 'Z', '3': 'E', '4': 'A',
        '5': 'S', '6': 'G', '7': 'T', '8': 'B', '9': 'g'
      };
      return digitMap[match] || match;
    })
    .replace(/rn/g, 'm')
    .replace(/cl/g, 'd')
    .replace(/ii/g, 'n')
    .replace(/vv/g, 'w')
    .replace(/nn/g, 'm')
    .replace(/oo/g, 'o')
    .replace(/aa/g, 'a')
    .replace(/ee/g, 'e');
  
  return corrected;
}

/**
 * Corrige una palabra individual
 * @param word - Palabra a corregir
 * @returns Resultado de la corrección
 */
function correctWord(word: string): WordCorrection {
  // Limpiar la palabra
  const cleanWord = word.replace(/[^\wáéíóúñü]/g, '').toLowerCase();
  
  if (cleanWord.length < 2) {
    return { word, suggestions: [word], confidence: 1.0 };
  }
  
  // Si la palabra está en el diccionario, no necesita corrección
  if (SPANISH_DICTIONARY.has(cleanWord)) {
    return { word, suggestions: [word], confidence: 1.0 };
  }
  
  // Aplicar correcciones específicas de OCR
  const ocrCorrected = applyOCRSpecificCorrections(cleanWord);
  if (SPANISH_DICTIONARY.has(ocrCorrected)) {
    return { word, suggestions: [ocrCorrected], confidence: 0.9 };
  }
  
  // Buscar sugerencias en el diccionario
  const suggestions = findSuggestions(cleanWord);
  
  if (suggestions.suggestions.length > 0 && suggestions.confidence > 0.6) {
    return suggestions;
  }
  
  // Si no se encuentra nada, devolver la palabra original
  return { word, suggestions: [word], confidence: 0.3 };
}

/**
 * Corrige texto completo aplicando correcciones de OCR
 * @param text - Texto a corregir
 * @returns Resultado de la corrección
 */
export function correctOCRText(text: string): CorrectionResult {
  console.log('🔤 OCRCorrector: Iniciando corrección de texto OCR...');
  
  const words = text.split(/(\s+|[^\wáéíóúñü])/);
  const corrections: Array<{ original: string; corrected: string; confidence: number; position: number }> = [];
  let correctedText = '';
  let position = 0;
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    
    // Si es un espacio o puntuación, mantenerlo
    if (/^\s+$/.test(word) || /^[^\wáéíóúñü]+$/.test(word)) {
      correctedText += word;
      continue;
    }
    
    // Corregir la palabra
    const correction = correctWord(word);
    
    if (correction.confidence < 0.8 && correction.suggestions[0] !== word) {
      corrections.push({
        original: word,
        corrected: correction.suggestions[0],
        confidence: correction.confidence,
        position: position
      });
      correctedText += correction.suggestions[0];
    } else {
      correctedText += word;
    }
    
    position += word.length;
  }
  
  // Calcular confianza general
  const overallConfidence = corrections.length > 0 ? 
    corrections.reduce((sum, c) => sum + c.confidence, 0) / corrections.length : 1.0;
  
  console.log(`🔤 OCRCorrector: Correcciones aplicadas: ${corrections.length}`);
  console.log(`🔤 OCRCorrector: Confianza general: ${overallConfidence.toFixed(2)}`);
  
  return {
    originalText: text,
    correctedText: correctedText.trim(),
    corrections,
    confidence: overallConfidence
  };
}

/**
 * Mejora el texto aplicando correcciones de contexto
 * @param text - Texto a mejorar
 * @returns Texto mejorado
 */
export function improveTextContext(text: string): string {
  console.log('📝 TextImprover: Mejorando contexto del texto...');
  
  let improved = text;
  
  // Correcciones de contexto comunes
  const contextCorrections = [
    // Artículos mal reconocidos
    [/\\bel\\b/g, 'el'],
    [/\\bla\\b/g, 'la'],
    [/\\blos\\b/g, 'los'],
    [/\\blas\\b/g, 'las'],
    [/\\bun\\b/g, 'un'],
    [/\\buna\\b/g, 'una'],
    
    // Preposiciones mal reconocidas
    [/\\bde\\b/g, 'de'],
    [/\\bdel\\b/g, 'del'],
    [/\\bal\\b/g, 'al'],
    [/\\bpor\\b/g, 'por'],
    [/\\bpara\\b/g, 'para'],
    [/\\bcon\\b/g, 'con'],
    [/\\bsin\\b/g, 'sin'],
    
    // Conjunciones mal reconocidas
    [/\\bque\\b/g, 'que'],
    [/\\bqué\\b/g, 'qué'],
    [/\\bcomo\\b/g, 'como'],
    [/\\bcuando\\b/g, 'cuando'],
    [/\\bdonde\\b/g, 'donde'],
    [/\\bporque\\b/g, 'porque'],
    
    // Palabras comunes mal reconocidas
    [/\\bmuy\\b/g, 'muy'],
    [/\\bmás\\b/g, 'más'],
    [/\\bmenos\\b/g, 'menos'],
    [/\\btodo\\b/g, 'todo'],
    [/\\btodos\\b/g, 'todos'],
    [/\\btodas\\b/g, 'todas'],
    
    // Correcciones de puntuación
    [/\\s+/g, ' '], // Múltiples espacios a uno
    [/\\s+([.!?])/g, '$1'], // Espacios antes de puntuación
    [/([.!?])\\s*([A-Z])/g, '$1 $2'], // Espacios después de puntuación
  ];
  
  // Aplicar correcciones
  for (const [pattern, replacement] of contextCorrections) {
    improved = improved.replace(pattern, replacement as string);
  }
  
  // Limpiar espacios extra
  improved = improved.replace(/\\s+/g, ' ').trim();
  
  console.log('📝 TextImprover: Contexto mejorado');
  
  return improved;
}

/**
 * Función principal para corregir y mejorar texto de OCR
 * @param text - Texto original del OCR
 * @returns Texto corregido y mejorado
 */
export function processOCRText(text: string): string {
  console.log('🔄 OCRProcessor: Procesando texto completo...');
  
  // Paso 1: Mejorar contexto
  let processed = improveTextContext(text);
  
  // Paso 2: Aplicar correcciones de OCR
  const correctionResult = correctOCRText(processed);
  
  // Paso 3: Mejorar contexto final
  processed = improveTextContext(correctionResult.correctedText);
  
  console.log('🔄 OCRProcessor: Procesamiento completado');
  console.log(`🔄 OCRProcessor: Texto original: ${text.length} caracteres`);
  console.log(`🔄 OCRProcessor: Texto procesado: ${processed.length} caracteres`);
  console.log(`🔄 OCRProcessor: Correcciones aplicadas: ${correctionResult.corrections.length}`);
  
  return processed;
}
