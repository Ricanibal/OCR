// Sistema de reconstrucción de palabras fragmentadas para OCR
// Detecta y corrige palabras que han sido divididas incorrectamente

interface WordReconstructionResult {
  originalText: string;
  reconstructedText: string;
  corrections: Array<{
    original: string;
    corrected: string;
    confidence: number;
  }>;
  confidence: number;
}

// Diccionario expandido de palabras comunes en español
const SPANISH_WORDS = new Set([
  // Palabras básicas
  'mantener', 'mantiene', 'mantenido', 'mantenimiento',
  'conocer', 'conoce', 'conocido', 'conocimiento',
  'hacer', 'hace', 'hecho', 'haciendo',
  'decir', 'dice', 'dicho', 'diciendo',
  'tener', 'tiene', 'tenido', 'teniendo',
  'venir', 'viene', 'venido', 'viniendo',
  'poder', 'puede', 'podido', 'pudiendo',
  'querer', 'quiere', 'querido', 'queriendo',
  'saber', 'sabe', 'sabido', 'sabiendo',
  'ver', 've', 'visto', 'viendo',
  'ir', 'va', 'ido', 'yendo',
  'ser', 'es', 'sido', 'siendo',
  'estar', 'está', 'estado', 'estando',
  
  // Palabras comunes que se fragmentan frecuentemente
  'también', 'tampoco', 'siempre', 'nunca', 'jamás',
  'mientras', 'durante', 'antes', 'después', 'entonces',
  'además', 'asimismo', 'igualmente', 'incluso',
  'aunque', 'pero', 'sin', 'hasta', 'desde',
  'hacia', 'sobre', 'bajo', 'entre', 'dentro',
  'fuera', 'cerca', 'lejos', 'aquí', 'allí',
  'ahora', 'hoy', 'ayer', 'mañana', 'siempre',
  
  // Palabras técnicas y académicas
  'conocimiento', 'aprendizaje', 'enseñanza', 'educación',
  'investigación', 'desarrollo', 'progreso', 'avance',
  'innovación', 'tecnología', 'ciencia', 'estudio',
  'análisis', 'síntesis', 'método', 'técnica',
  'proceso', 'sistema', 'estructura', 'organización',
  'comunicación', 'información', 'datos', 'resultados',
  'conclusión', 'recomendación', 'sugerencia', 'propuesta',
  
  // Palabras de contexto filosófico/literario
  'pensamiento', 'reflexión', 'meditación', 'contemplación',
  'filosofía', 'ética', 'moral', 'valores', 'principios',
  'libertad', 'justicia', 'igualdad', 'dignidad', 'honor',
  'verdad', 'realidad', 'existencia', 'vida', 'muerte',
  'amor', 'odio', 'paz', 'guerra', 'conflicto',
  'sociedad', 'comunidad', 'individuo', 'persona', 'ser',
  'naturaleza', 'universo', 'mundo', 'tierra', 'cielo',
  
  // Verbos comunes que se fragmentan
  'comprender', 'entender', 'explicar', 'describir',
  'analizar', 'estudiar', 'investigar', 'examinar',
  'observar', 'notar', 'percibir', 'sentir',
  'experimentar', 'vivir', 'existir', 'ser',
  'transformar', 'cambiar', 'modificar', 'alterar',
  'mejorar', 'empeorar', 'aumentar', 'disminuir',
  'crear', 'destruir', 'construir', 'edificar',
  'producir', 'generar', 'causar', 'originar',
  
  // Adjetivos comunes
  'importante', 'necesario', 'posible', 'imposible',
  'difícil', 'fácil', 'simple', 'complejo',
  'grande', 'pequeño', 'alto', 'bajo',
  'bueno', 'malo', 'mejor', 'peor',
  'nuevo', 'viejo', 'joven', 'antiguo',
  'moderno', 'tradicional', 'actual', 'pasado',
  'futuro', 'presente', 'eterno', 'temporal',
  
  // Sustantivos comunes
  'problema', 'solución', 'respuesta', 'pregunta',
  'duda', 'certeza', 'confianza', 'esperanza',
  'miedo', 'alegría', 'tristeza', 'felicidad',
  'sufrimiento', 'dolor', 'placer', 'satisfacción',
  'trabajo', 'descanso', 'esfuerzo', 'relajación',
  'familia', 'amigos', 'compañeros', 'vecinos',
  'profesores', 'estudiantes', 'alumnos', 'maestros',
  
  // Palabras de conexión
  'porque', 'aunque', 'mientras', 'cuando',
  'donde', 'como', 'que', 'cual',
  'quien', 'cuyo', 'cuya', 'cuyos',
  'cuyas', 'este', 'esta', 'estos',
  'estas', 'ese', 'esa', 'esos',
  'esas', 'aquel', 'aquella', 'aquellos',
  'aquellas', 'todo', 'toda', 'todos',
  'todas', 'algo', 'nada', 'alguien',
  'nadie', 'alguno', 'ninguno', 'algunos',
  'ningunos', 'alguna', 'ninguna', 'algunas',
  'ningunas'
]);

/**
 * Detecta palabras fragmentadas en el texto
 * @param text - Texto a analizar
 * @returns Array de palabras fragmentadas detectadas
 */
function detectFragmentedWords(text: string): Array<{ fragments: string[]; position: number; length: number }> {
  const words = text.split(/\s+/);
  const fragmentedWords: Array<{ fragments: string[]; position: number; length: number }> = [];
  
  let currentPosition = 0;
  
  for (let i = 0; i < words.length - 1; i++) {
    const currentWord = words[i].toLowerCase().replace(/[^\wáéíóúñü]/g, '');
    const nextWord = words[i + 1].toLowerCase().replace(/[^\wáéíóúñü]/g, '');
    
    // Verificar si dos palabras consecutivas podrían formar una palabra válida
    const combined = currentWord + nextWord;
    
    if (combined.length >= 4 && SPANISH_WORDS.has(combined)) {
      // Verificar que las palabras individuales no sean palabras válidas por sí solas
      const currentIsValid = SPANISH_WORDS.has(currentWord) && currentWord.length >= 3;
      const nextIsValid = SPANISH_WORDS.has(nextWord) && nextWord.length >= 3;
      
      // Si la combinación es válida pero las partes individuales no (o son muy cortas)
      if (!currentIsValid || !nextIsValid || currentWord.length < 3 || nextWord.length < 3) {
        fragmentedWords.push({
          fragments: [words[i], words[i + 1]],
          position: currentPosition,
          length: words[i].length + words[i + 1].length + 1 // +1 por el espacio
        });
      }
    }
    
    currentPosition += words[i].length + 1; // +1 por el espacio
  }
  
  return fragmentedWords;
}

/**
 * Reconstruye una palabra fragmentada
 * @param fragments - Fragmentos de la palabra
 * @returns Palabra reconstruida
 */
function reconstructWord(fragments: string[]): string {
  const combined = fragments.join('').toLowerCase().replace(/[^\wáéíóúñü]/g, '');
  
  // Buscar la palabra más probable en el diccionario
  if (SPANISH_WORDS.has(combined)) {
    return combined;
  }
  
  // Si no está en el diccionario, buscar palabras similares
  const similarWords = findSimilarWords(combined);
  if (similarWords.length > 0) {
    return similarWords[0];
  }
  
  // Si no se encuentra nada, devolver la combinación original
  return fragments.join('');
}

/**
 * Encuentra palabras similares en el diccionario
 * @param word - Palabra a buscar
 * @returns Array de palabras similares
 */
function findSimilarWords(word: string): string[] {
  const similar: string[] = [];
  
  for (const dictWord of SPANISH_WORDS) {
    if (dictWord.length >= word.length - 2 && dictWord.length <= word.length + 2) {
      const similarity = calculateSimilarity(word, dictWord);
      if (similarity > 0.8) {
        similar.push(dictWord);
      }
    }
  }
  
  return similar.sort((a, b) => calculateSimilarity(word, b) - calculateSimilarity(word, a));
}

/**
 * Calcula la similitud entre dos palabras usando distancia de Levenshtein
 * @param word1 - Primera palabra
 * @param word2 - Segunda palabra
 * @returns Similitud entre 0 y 1
 */
function calculateSimilarity(word1: string, word2: string): number {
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
 * Corrige espacios incorrectos en el texto
 * @param text - Texto a corregir
 * @returns Texto con espacios corregidos
 */
function correctSpaces(text: string): string {
  let corrected = text;
  
  // Patrones comunes de fragmentación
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
    { pattern: /\bpropues\s+ta\b/gi, replacement: 'propuesta' }
  ];
  
  // Aplicar correcciones de patrones
  for (const { pattern, replacement } of spacePatterns) {
    corrected = corrected.replace(pattern, replacement);
  }
  
  return corrected;
}

/**
 * Reconstruye texto con palabras fragmentadas corregidas
 * @param text - Texto original
 * @returns Resultado de la reconstrucción
 */
export function reconstructFragmentedWords(text: string): WordReconstructionResult {
  console.log('🔧 WordReconstructor: Iniciando reconstrucción de palabras fragmentadas...');
  
  // Paso 1: Corregir espacios incorrectos usando patrones conocidos
  let corrected = correctSpaces(text);
  
  // Paso 2: Detectar palabras fragmentadas restantes
  const fragmentedWords = detectFragmentedWords(corrected);
  
  // Paso 3: Reconstruir palabras fragmentadas
  const corrections: Array<{ original: string; corrected: string; confidence: number }> = [];
  
  // Procesar de atrás hacia adelante para no afectar las posiciones
  for (let i = fragmentedWords.length - 1; i >= 0; i--) {
    const fragmented = fragmentedWords[i];
    const reconstructed = reconstructWord(fragmented.fragments);
    
    if (reconstructed !== fragmented.fragments.join(' ')) {
      const original = fragmented.fragments.join(' ');
      const start = fragmented.position;
      const end = start + fragmented.length;
      
      corrected = corrected.substring(0, start) + reconstructed + corrected.substring(end);
      
      corrections.push({
        original,
        corrected: reconstructed,
        confidence: 0.9
      });
    }
  }
  
  // Calcular confianza general
  const confidence = corrections.length > 0 ? 
    corrections.reduce((sum, c) => sum + c.confidence, 0) / corrections.length : 1.0;
  
  console.log(`🔧 WordReconstructor: Reconstruidas ${corrections.length} palabras fragmentadas`);
  console.log(`🔧 WordReconstructor: Confianza promedio: ${confidence.toFixed(2)}`);
  
  return {
    originalText: text,
    reconstructedText: corrected,
    corrections,
    confidence
  };
}
