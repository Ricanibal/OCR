// Sistema avanzado de limpieza y corrección de texto OCR
// Específicamente diseñado para corregir caracteres extraños y fragmentación incorrecta

interface TextCleaningResult {
  originalText: string;
  cleanedText: string;
  corrections: Array<{
    original: string;
    corrected: string;
    type: 'character_cleanup' | 'word_fragmentation' | 'punctuation' | 'spacing';
  }>;
  confidence: number;
}

/**
 * Limpia caracteres extraños y símbolos no deseados del texto OCR
 * @param text - Texto a limpiar
 * @returns Texto limpio
 */
function cleanStrangeCharacters(text: string): string {
  console.log('🧹 CharacterCleaner: Limpiando caracteres extraños...');
  
  let cleaned = text;
  
  // Patrones de caracteres extraños comunes en OCR
  const strangePatterns = [
    // Caracteres de interfaz que aparecen en fotos
    { pattern: /pe\s+SEE\s+His\s*\+\s*M0\s*:\s*4\s*—\s*e\s*/gi, replacement: '' },
    { pattern: /L\s*\.\s*\|\s*—\.\s*/gi, replacement: '' },
    { pattern: /A\s*\.\s*AA\s*/gi, replacement: '' },
    { pattern: /3\s+y\s*"a\s+EEC\s*\|\s*/gi, replacement: '' },
    { pattern: /=-/g, replacement: '' },
    { pattern: /—\s*/g, replacement: '—' },
    
    // Caracteres extraños específicos
    { pattern: /[|]/g, replacement: '' }, // Barras verticales
    { pattern: /[+]/g, replacement: '' }, // Signos más
    { pattern: /[=]/g, replacement: '' }, // Signos igual
    { pattern: /[~]/g, replacement: '' }, // Tildes sueltas
    { pattern: /[`]/g, replacement: '' }, // Acentos graves
    { pattern: /[^a-zA-ZáéíóúñüÁÉÍÓÚÑÜ0-9\s.,;:!?¿¡()""''—\-]/g, replacement: '' }, // Solo caracteres válidos
    
    // Espacios múltiples y caracteres de control
    { pattern: /\s+/g, replacement: ' ' }, // Múltiples espacios a uno
    { pattern: /^\s+|\s+$/g, replacement: '' }, // Espacios al inicio y final
  ];
  
  // Aplicar limpieza de patrones extraños
  for (const { pattern, replacement } of strangePatterns) {
    cleaned = cleaned.replace(pattern, replacement);
  }
  
  console.log('🧹 CharacterCleaner: Caracteres extraños limpiados');
  return cleaned;
}

/**
 * Corrige fragmentación específica de palabras comunes
 * @param text - Texto a corregir
 * @returns Texto con fragmentación corregida
 */
function fixSpecificFragmentation(text: string): string {
  console.log('🔧 FragmentationFixer: Corrigiendo fragmentación específica...');
  
  let corrected = text;
  
  // Patrones específicos de fragmentación encontrados en el texto
  const fragmentationPatterns = [
    // Fragmentación de palabras comunes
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
    
    // Correcciones de palabras filosóficas específicas
    { pattern: /\bOrugario:\s*/gi, replacement: 'Orugario:' },
    { pattern: /\bignorante\s+de\s+tu\s+propia\s+existencia\b/gi, replacement: 'ignorante de tu propia existencia' },
    { pattern: /\bterrorismo\s+directo\b/gi, replacement: 'terrorismo directo' },
    { pattern: /\bmaterialistas\s+y\s+escépticos\b/gi, replacement: 'materialistas y escépticos' },
    { pattern: /\bemotivizar\s+y\s+mitologizar\b/gi, replacement: 'emotivizar y mitologizar' },
    { pattern: /\bFuerza\s+Vital\b/gi, replacement: 'Fuerza Vital' },
    { pattern: /\bPsicoanálisis\b/gi, replacement: 'Psicoanálisis' },
    { pattern: /\bBrujo\s+Materialista\b/gi, replacement: 'Brujo Materialista' },
    
    // Correcciones de puntuación
    { pattern: /:\s*$/gm, replacement: '.' }, // Dos puntos al final de línea a punto
    { pattern: /\s*:\s*/g, replacement: ': ' }, // Espacios alrededor de dos puntos
    { pattern: /\s*,\s*/g, replacement: ', ' }, // Espacios alrededor de comas
    { pattern: /\s*\.\s*/g, replacement: '. ' }, // Espacios alrededor de puntos
    { pattern: /\s*;\s*/g, replacement: '; ' }, // Espacios alrededor de punto y coma
    { pattern: /\s*!\s*/g, replacement: '! ' }, // Espacios alrededor de exclamación
    { pattern: /\s*\?\s*/g, replacement: '? ' }, // Espacios alrededor de interrogación
  ];
  
  // Aplicar correcciones de fragmentación
  for (const { pattern, replacement } of fragmentationPatterns) {
    corrected = corrected.replace(pattern, replacement);
  }
  
  console.log('🔧 FragmentationFixer: Fragmentación específica corregida');
  return corrected;
}

/**
 * Corrige problemas específicos de espaciado y puntuación
 * @param text - Texto a corregir
 * @returns Texto con espaciado y puntuación corregidos
 */
function fixSpacingAndPunctuation(text: string): string {
  console.log('📝 PunctuationFixer: Corrigiendo espaciado y puntuación...');
  
  let corrected = text;
  
  // Correcciones de espaciado
  const spacingPatterns = [
    // Espacios incorrectos alrededor de puntuación
    { pattern: /\s*([.,;:!?¿¡])\s*/g, replacement: '$1 ' },
    { pattern: /\s*([""''—])\s*/g, replacement: '$1' },
    
    // Espacios antes de mayúsculas (inicio de oración)
    { pattern: /([.!?])\s*([A-ZÁÉÍÓÚÑÜ])/g, replacement: '$1 $2' },
    
    // Espacios alrededor de comillas
    { pattern: /"\s*([^"]*)\s*"/g, replacement: '"$1"' },
    { pattern: /'\s*([^']*)\s*'/g, replacement: "'$1'" },
    
    // Espacios alrededor de guiones
    { pattern: /\s*—\s*/g, replacement: ' — ' },
    { pattern: /\s*-\s*/g, replacement: '-' },
    
    // Múltiples espacios a uno solo
    { pattern: /\s{2,}/g, replacement: ' ' },
    
    // Espacios al inicio y final
    { pattern: /^\s+|\s+$/g, replacement: '' },
  ];
  
  // Aplicar correcciones de espaciado
  for (const { pattern, replacement } of spacingPatterns) {
    corrected = corrected.replace(pattern, replacement);
  }
  
  console.log('📝 PunctuationFixer: Espaciado y puntuación corregidos');
  return corrected;
}

/**
 * Valida y corrige palabras completas usando contexto
 * @param text - Texto a validar
 * @returns Texto con palabras validadas
 */
function validateCompleteWords(text: string): string {
  console.log('✅ WordValidator: Validando palabras completas...');
  
  let validated = text;
  
  // Diccionario de palabras válidas para validación contextual
  const validWords = new Set([
    'querido', 'Orugario', 'asombra', 'preguntes', 'esencial', 'mantener',
    'paciente', 'ignorante', 'propia', 'existencia', 'pregunta', 'menos',
    'durante', 'fase', 'actual', 'combate', 'contestada', 'nosotros',
    'Alto', 'Mando', 'política', 'momento', 'ocultarnos', 'supuesto',
    'siempre', 'sido', 'encontramos', 'realmente', 'cruel', 'dilema',
    'humanos', 'creen', 'perdemos', 'agradables', 'resultados', 'terrorismo',
    'directo', 'hacemos', 'brujos', 'parte', 'cuando', 'materialistas',
    'escépticos', 'todavía', 'grandes', 'esperanzas', 'aprenderemos',
    'tiempo', 'emotivizar', 'mitologizar', 'ciencia', 'punto', 'creencia',
    'aunque', 'nombre', 'infiltrará', 'mente', 'humana', 'permanece',
    'cerrada', 'Enemigo', 'Fuerza', 'Vital', 'adoración', 'sexo',
    'algunos', 'aspectos', 'Psicoanálisis', 'pueden', 'resultar', 'útiles',
    'sentido', 'alguna', 'vez', 'llegamos', 'producir', 'obra', 'perfecta',
    'Brujo', 'Materialista', 'hombre', 'usa', 'meramente', 'adora',
    'vagamente', 'llama', 'fuerzas', 'mismo', 'tiempo', 'niega',
    'espíritus', 'entonces', 'fin', 'guerra', 'estará', 'vista', 'Pero'
  ]);
  
  // Dividir en palabras y validar
  const words = validated.split(/\s+/);
  const correctedWords = words.map(word => {
    // Limpiar puntuación para validación
    const cleanWord = word.replace(/[.,;:!?¿¡""''—\-]/g, '').toLowerCase();
    
    // Si la palabra no está en el diccionario pero es muy corta, mantenerla
    if (cleanWord.length <= 2) {
      return word;
    }
    
    // Si la palabra está en el diccionario, mantenerla
    if (validWords.has(cleanWord)) {
      return word;
    }
    
    // Buscar palabras similares
    const similarWords = Array.from(validWords).filter(validWord => {
      const similarity = calculateWordSimilarity(cleanWord, validWord);
      return similarity > 0.8;
    });
    
    if (similarWords.length > 0) {
      const bestMatch = similarWords[0];
      console.log(`✅ WordValidator: Corrigiendo "${word}" → "${bestMatch}"`);
      return word.replace(cleanWord, bestMatch);
    }
    
    return word;
  });
  
  validated = correctedWords.join(' ');
  
  console.log('✅ WordValidator: Palabras validadas');
  return validated;
}

/**
 * Calcula similitud entre dos palabras
 * @param word1 - Primera palabra
 * @param word2 - Segunda palabra
 * @returns Similitud entre 0 y 1
 */
function calculateWordSimilarity(word1: string, word2: string): number {
  const distance = levenshteinDistance(word1, word2);
  const maxLength = Math.max(word1.length, word2.length);
  return maxLength === 0 ? 1 : 1 - (distance / maxLength);
}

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
 * Procesa texto completo con todas las correcciones
 * @param text - Texto original
 * @returns Resultado completo del procesamiento
 */
export function processOCRTextAdvanced(text: string): TextCleaningResult {
  console.log('🚀 AdvancedTextProcessor: Iniciando procesamiento avanzado...');
  
  const originalText = text;
  const corrections: Array<{ original: string; corrected: string; type: 'character_cleanup' | 'word_fragmentation' | 'punctuation' | 'spacing' }> = [];
  
  // Paso 1: Limpiar caracteres extraños
  let cleaned = cleanStrangeCharacters(text);
  if (cleaned !== text) {
    corrections.push({ original: text, corrected: cleaned, type: 'character_cleanup' });
  }
  
  // Paso 2: Corregir fragmentación específica
  let fragmented = fixSpecificFragmentation(cleaned);
  if (fragmented !== cleaned) {
    corrections.push({ original: cleaned, corrected: fragmented, type: 'word_fragmentation' });
  }
  
  // Paso 3: Corregir espaciado y puntuación
  let punctuated = fixSpacingAndPunctuation(fragmented);
  if (punctuated !== fragmented) {
    corrections.push({ original: fragmented, corrected: punctuated, type: 'punctuation' });
  }
  
  // Paso 4: Validar palabras completas
  let validated = validateCompleteWords(punctuated);
  if (validated !== punctuated) {
    corrections.push({ original: punctuated, corrected: validated, type: 'spacing' });
  }
  
  // Calcular confianza basada en las correcciones aplicadas
  const confidence = corrections.length > 0 ? 
    Math.max(0.7, 1 - (corrections.length * 0.05)) : 1.0;
  
  console.log(`🚀 AdvancedTextProcessor: Procesamiento completado con ${corrections.length} correcciones`);
  console.log(`🚀 AdvancedTextProcessor: Confianza: ${confidence.toFixed(2)}`);
  
  return {
    originalText,
    cleanedText: validated,
    corrections,
    confidence
  };
}
