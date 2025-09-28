// Resumen extractivo en español con tokenización por oraciones y scoring TF/TF-IDF

interface SummarizationOptions {
  maxLength?: number;
  language?: string;
  style?: 'bullet' | 'paragraph' | 'key-points';
  focus?: string;
}

interface SummarizationResult {
  summary: string;
  originalLength: number;
  summaryLength: number;
  compressionRatio: number;
  keyPoints: string[];
  confidence: number;
}

interface SentenceScore {
  sentence: string;
  score: number;
  index: number;
}

// Lista de stopwords en español embebida
const SPANISH_STOPWORDS = new Set([
  'el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'es', 'se', 'no', 'te', 'lo', 'le', 'da', 'su', 'por', 'son', 'con', 'para', 'al', 'del', 'los', 'las', 'una', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
  'me', 'mi', 'tu', 'sus', 'nuestro', 'nuestra', 'nuestros', 'nuestras', 'vuestro', 'vuestra', 'vuestros', 'vuestras',
  'este', 'esta', 'estos', 'estas', 'ese', 'esa', 'esos', 'esas', 'aquel', 'aquella', 'aquellos', 'aquellas',
  'yo', 'tú', 'él', 'ella', 'nosotros', 'nosotras', 'vosotros', 'vosotras', 'ellos', 'ellas',
  'muy', 'más', 'menos', 'mucho', 'muchos', 'muchas', 'poco', 'pocos', 'pocas', 'todo', 'todos', 'todas',
  'como', 'cuando', 'donde', 'porque', 'si', 'aunque', 'pero', 'sin', 'hasta', 'desde', 'hacia', 'sobre', 'bajo', 'entre',
  'también', 'tampoco', 'solo', 'sólo', 'incluso', 'además', 'asimismo', 'igualmente', 'mientras', 'durante', 'antes', 'después',
  'aquí', 'allí', 'ahí', 'entonces', 'ahora', 'hoy', 'ayer', 'mañana', 'siempre', 'nunca', 'jamás', 'aún', 'todavía',
  'ser', 'estar', 'haber', 'tener', 'hacer', 'decir', 'ir', 'venir', 'ver', 'saber', 'poder', 'querer', 'deber'
]);

/**
 * Tokeniza texto por oraciones usando regex avanzado
 * @param text - Texto a tokenizar
 * @returns Array de oraciones
 */
export function tokenizeSentences(text: string): string[] {
  // Regex para dividir por oraciones: (?<=[.!?])\s+
  // Busca espacios que siguen a punto, exclamación o interrogación
  const sentenceRegex = /(?<=[.!?])\s+/;
  
  return text
    .split(sentenceRegex)
    .map(sentence => sentence.trim())
    .filter(sentence => sentence.length > 0);
}

/**
 * Normaliza texto: minúsculas, stopwords y puntuación
 * @param text - Texto a normalizar
 * @returns Texto normalizado
 */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\sáéíóúüñ]/g, ' ') // Remover puntuación, mantener acentos
    .replace(/\s+/g, ' ') // Normalizar espacios
    .trim();
}

/**
 * Extrae palabras del texto normalizado, filtrando stopwords
 * @param text - Texto normalizado
 * @returns Array de palabras significativas
 */
export function extractWords(text: string): string[] {
  return text
    .split(/\s+/)
    .filter(word => word.length > 2) // Palabras de más de 2 caracteres
    .filter(word => !SPANISH_STOPWORDS.has(word));
}

/**
 * Calcula frecuencia de términos (TF) para cada palabra
 * @param words - Array de palabras
 * @returns Map con frecuencia de cada palabra
 */
export function calculateTF(words: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  
  words.forEach(word => {
    tf.set(word, (tf.get(word) || 0) + 1);
  });
  
  return tf;
}

/**
 * Calcula TF-IDF estimado usando el propio documento como corpus
 * @param sentences - Array de oraciones
 * @returns Map con scores TF-IDF para cada palabra
 */
export function calculateTFIDF(sentences: string[]): Map<string, number> {
  const wordTF = new Map<string, Map<string, number>>(); // palabra -> {oración: tf}
  const wordDF = new Map<string, number>(); // palabra -> número de oraciones que la contienen
  const totalSentences = sentences.length;
  
  // Calcular TF para cada palabra en cada oración
  sentences.forEach((sentence, sentenceIndex) => {
    const normalizedSentence = normalizeText(sentence);
    const words = extractWords(normalizedSentence);
    const tf = calculateTF(words);
    
    words.forEach(word => {
      if (!wordTF.has(word)) {
        wordTF.set(word, new Map());
      }
      wordTF.get(word)!.set(sentenceIndex.toString(), tf.get(word) || 0);
      
      // Contar en cuántas oraciones aparece la palabra
      wordDF.set(word, (wordDF.get(word) || 0) + 1);
    });
  });
  
  // Calcular TF-IDF
  const tfidf = new Map<string, number>();
  
  wordTF.forEach((sentenceTFs, word) => {
    const df = wordDF.get(word) || 1;
    const idf = Math.log(totalSentences / df);
    
    // TF-IDF promedio de la palabra en todo el documento
    let totalTfIdf = 0;
    sentenceTFs.forEach(tf => {
      totalTfIdf += tf * idf;
    });
    
    tfidf.set(word, totalTfIdf / sentenceTFs.size);
  });
  
  return tfidf;
}

/**
 * Calcula score para cada oración basado en TF-IDF
 * @param sentences - Array de oraciones
 * @param tfidf - Map con scores TF-IDF
 * @returns Array de scores de oraciones
 */
export function scoreSentences(sentences: string[], tfidf: Map<string, number>): SentenceScore[] {
  return sentences.map((sentence, index) => {
    const normalizedSentence = normalizeText(sentence);
    const words = extractWords(normalizedSentence);
    
    // Score = suma de TF-IDF de palabras únicas en la oración
    const uniqueWords = new Set(words);
    let score = 0;
    
    uniqueWords.forEach(word => {
      score += tfidf.get(word) || 0;
    });
    
    // Normalizar por longitud de oración
    const normalizedScore = score / Math.sqrt(words.length);
    
    return {
      sentence,
      score: normalizedScore,
      index
    };
  });
}

/**
 * Función principal de resumen extractivo
 * @param text - Texto a resumir
 * @param maxSentences - Número máximo de oraciones (default: 3)
 * @returns Resumen como string
 */
export function summarize(text: string, maxSentences: number = 3): string {
  if (!text.trim()) {
    return '';
  }
  
  // Tokenizar por oraciones
  const sentences = tokenizeSentences(text);
  
  if (sentences.length <= maxSentences) {
    return sentences.join(' ');
  }
  
  // Calcular TF-IDF
  const tfidf = calculateTFIDF(sentences);
  
  // Calcular scores de oraciones
  const sentenceScores = scoreSentences(sentences, tfidf);
  
  // Seleccionar top-k oraciones por score
  const topSentences = sentenceScores
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences);
  
  // Ordenar por posición original en el texto
  const orderedSentences = topSentences
    .sort((a, b) => a.index - b.index)
    .map(item => item.sentence);
  
  return orderedSentences.join(' ');
}

/**
 * Divide texto en párrafos para TTS
 * @param text - Texto a dividir
 * @returns Array de párrafos
 */
export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/) // Dividir por párrafos (doble salto de línea)
    .map(paragraph => paragraph.trim())
    .filter(paragraph => paragraph.length > 0);
}

/**
 * Clase principal del resumidor (mantiene compatibilidad con código existente)
 */
class TextSummarizer {
  private readonly maxLength: number;
  // private readonly language: string;

  constructor(options: SummarizationOptions = {}) {
    this.maxLength = options.maxLength || 200;
    // this.language = options.language || 'es';
  }

  async summarize(
    text: string, 
    options: SummarizationOptions = {}
  ): Promise<SummarizationResult> {
    // Usar opciones si se proporcionan
    const maxLength = options.maxLength || this.maxLength;
    console.log('Using maxLength:', maxLength);
    if (!text.trim()) {
      throw new Error('No text provided for summarization');
    }

    // Usar la nueva función de resumen extractivo
    const maxSentences = Math.max(1, Math.floor(this.maxLength / 50)); // Estimación de oraciones
    const summary = summarize(text, maxSentences);

    // const sentences = tokenizeSentences(text);
    const keyPoints = this.extractKeyPoints(text);
    
    const compressionRatio = Math.round((summary.length / text.length) * 100);
    const confidence = this.calculateConfidence(text, summary, keyPoints);

    return {
      summary,
      originalLength: text.length,
      summaryLength: summary.length,
      compressionRatio,
      keyPoints,
      confidence
    };
  }

  private extractKeyPoints(text: string): string[] {
    const sentences = tokenizeSentences(text);
    const tfidf = calculateTFIDF(sentences);
    const sentenceScores = scoreSentences(sentences, tfidf);
    
    return sentenceScores
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(item => item.sentence);
  }

  private calculateConfidence(
    originalText: string, 
    summary: string, 
    keyPoints: string[]
  ): number {
    const textLengthRatio = summary.length / originalText.length;
    const sentences = tokenizeSentences(originalText);
    const keyPointsCoverage = keyPoints.length / Math.max(1, sentences.length);
    
    let confidence = 0;
    
    if (textLengthRatio > 0.1 && textLengthRatio < 0.8) confidence += 40;
    if (keyPointsCoverage > 0.3) confidence += 30;
    if (summary.length > 50) confidence += 20;
    if (keyPoints.length > 0) confidence += 10;

    return Math.min(100, confidence);
  }

  // Métodos de utilidad adicionales
  extractKeywords(text: string, count: number = 10): string[] {
    const sentences = tokenizeSentences(text);
    const tfidf = calculateTFIDF(sentences);
    
    return Array.from(tfidf.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, count)
      .map(([word]) => word);
  }

  getReadingTime(text: string, wordsPerMinute: number = 200): number {
    const words = text.split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
  }
}

export const summarizer = new TextSummarizer();
export type { SummarizationOptions, SummarizationResult, SentenceScore };
