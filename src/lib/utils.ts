// Utilidades generales para la aplicación

export class Utils {
  // Generar ID único
  static generateId(): string {
    return crypto.randomUUID();
  }

  // Formatear fecha
  static formatDate(date: Date, locale: string = 'es-ES'): string {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  // Formatear tiempo relativo
  static formatRelativeTime(date: Date, locale: string = 'es-ES'): string {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

    if (diffInSeconds < 60) {
      return rtf.format(-diffInSeconds, 'second');
    } else if (diffInSeconds < 3600) {
      return rtf.format(-Math.floor(diffInSeconds / 60), 'minute');
    } else if (diffInSeconds < 86400) {
      return rtf.format(-Math.floor(diffInSeconds / 3600), 'hour');
    } else {
      return rtf.format(-Math.floor(diffInSeconds / 86400), 'day');
    }
  }

  // Formatear tamaño de archivo
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Formatear duración
  static formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }
  }

  // Debounce function
  static debounce<T extends (...args: unknown[]) => unknown>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: ReturnType<typeof setTimeout>;
    
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  }

  // Throttle function
  static throttle<T extends (...args: unknown[]) => unknown>(
    func: T,
    limit: number
  ): (...args: Parameters<T>) => void {
    let inThrottle: boolean;
    
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  // Validar email
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validar URL
  static isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  // Sanitizar HTML
  static sanitizeHtml(html: string): string {
    const temp = document.createElement('div');
    temp.textContent = html;
    return temp.innerHTML;
  }

  // Capitalizar primera letra
  static capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // Convertir a slug
  static slugify(str: string): string {
    return str
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  // Truncar texto
  static truncate(str: string, length: number, suffix: string = '...'): string {
    if (str.length <= length) return str;
    return str.substring(0, length - suffix.length) + suffix;
  }

  // Obtener color de contraste
  static getContrastColor(hexColor: string): string {
    // Convertir hex a RGB
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);

    // Calcular luminancia
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    return luminance > 0.5 ? '#000000' : '#ffffff';
  }

  // Copiar al portapapeles
  static async copyToClipboard(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      // Fallback para navegadores que no soportan clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      try {
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        return successful;
      } catch (err) {
        document.body.removeChild(textArea);
        return false;
      }
    }
  }

  // Descargar archivo
  static downloadFile(content: string, filename: string, mimeType: string = 'text/plain'): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  }

  // Leer archivo como texto
  static readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }

  // Leer archivo como Data URL
  static readFileAsDataURL(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  // Convertir imagen a canvas
  static imageToCanvas(image: HTMLImageElement): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) throw new Error('Canvas context not available');
    
    canvas.width = image.width;
    canvas.height = image.height;
    ctx.drawImage(image, 0, 0);
    
    return canvas;
  }

  // Redimensionar imagen
  static resizeImage(
    image: HTMLImageElement, 
    maxWidth: number, 
    maxHeight: number
  ): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) throw new Error('Canvas context not available');
    
    const ratio = Math.min(maxWidth / image.width, maxHeight / image.height);
    const newWidth = image.width * ratio;
    const newHeight = image.height * ratio;
    
    canvas.width = newWidth;
    canvas.height = newHeight;
    ctx.drawImage(image, 0, 0, newWidth, newHeight);
    
    return canvas;
  }

  // Obtener metadatos de imagen
  static getImageMetadata(file: File): Promise<{
    width: number;
    height: number;
    size: number;
    type: string;
    lastModified: Date;
  }> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          width: img.width,
          height: img.height,
          size: file.size,
          type: file.type,
          lastModified: new Date(file.lastModified)
        });
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  // Detectar idioma del texto
  static detectLanguage(text: string): string {
    // Implementación básica - en producción usar una librería como franc
    const spanishWords = ['el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'es', 'se'];
    const englishWords = ['the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i'];
    
    const words = text.toLowerCase().split(/\s+/).slice(0, 100);
    const spanishCount = words.filter(word => spanishWords.includes(word)).length;
    const englishCount = words.filter(word => englishWords.includes(word)).length;
    
    if (spanishCount > englishCount) return 'es';
    if (englishCount > spanishCount) return 'en';
    return 'auto';
  }

  // Calcular similitud entre textos
  static calculateSimilarity(text1: string, text2: string): number {
    const words1 = text1.toLowerCase().split(/\s+/);
    const words2 = text2.toLowerCase().split(/\s+/);
    
    const set1 = new Set(words1);
    const set2 = new Set(words2);
    
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);
    
    return intersection.size / union.size;
  }

  // Generar hash simple
  static simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convertir a 32bit integer
    }
    return Math.abs(hash).toString(36);
  }

  // Verificar si es dispositivo móvil
  static isMobile(): boolean {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  // Verificar soporte de características
  static hasFeature(feature: string): boolean {
    const features: Record<string, boolean> = {
      'clipboard': 'clipboard' in navigator,
      'speechSynthesis': 'speechSynthesis' in window,
      'serviceWorker': 'serviceWorker' in navigator,
      'indexedDB': 'indexedDB' in window,
      'webWorkers': 'Worker' in window,
      'fileReader': 'FileReader' in window,
      'canvas': 'HTMLCanvasElement' in window,
      'webgl': 'WebGLRenderingContext' in window
    };
    
    return features[feature] || false;
  }
}

// Funciones de utilidad adicionales
export const delay = (ms: number): Promise<void> => 
  new Promise(resolve => setTimeout(resolve, ms));

export const retry = async <T>(
  fn: () => Promise<T>, 
  maxAttempts: number = 3, 
  delayMs: number = 1000
): Promise<T> => {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxAttempts) throw error;
      await delay(delayMs * attempt);
    }
  }
  throw new Error('Max attempts reached');
};

export const memoize = <T extends (...args: unknown[]) => unknown>(
  fn: T, 
  keyGenerator?: (...args: Parameters<T>) => string
): T => {
  const cache = new Map<string, ReturnType<T>>();
  
  return ((...args: Parameters<T>) => {
    const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key);
    }
    
    const result = fn(...args);
    cache.set(key, result as ReturnType<T>);
    return result;
  }) as T;
};

// OCR Worker Proxy
interface OCRWorkerMessage {
  type: 'recognize' | 'cancel';
  payload?: {
    image: ImageBitmap | Blob | URL;
    lang: 'spa';
  };
}

interface OCRWorkerResponse {
  type: 'progress' | 'done' | 'error';
  progress?: number;
  status?: string;
  text?: string;
  confidence?: number;
  error?: string;
}

interface OCRResult {
  text: string;
  correctedText?: string;
  recoveredText?: string;
  reconstructedText?: string;
  advancedText?: string;
  confidence: number;
}

interface OCRProgressCallback {
  (progress: number, status: string): void;
}

export class OcrProxy {
  private worker: Worker | null = null;
  private messageId = 0;
  private pendingMessages = new Map<number, {
    resolve: (result: OCRResult) => void;
    reject: (error: Error) => void;
    onProgress?: OCRProgressCallback;
  }>();

  constructor() {
    this.initializeWorker();
  }

  private initializeWorker(): void {
    try {
      this.worker = new Worker(new URL('../workers/ocr.worker.ts', import.meta.url), {
        type: 'module'
      });

      this.worker.onmessage = (event: MessageEvent<OCRWorkerResponse>) => {
        const { type, progress, status, text, confidence, error } = event.data;

        // Buscar el mensaje pendiente más reciente
        const latestMessageId = Math.max(...this.pendingMessages.keys());
        const pendingMessage = this.pendingMessages.get(latestMessageId);

        if (!pendingMessage) return;

        switch (type) {
          case 'progress':
            if (pendingMessage.onProgress && progress !== undefined && status) {
              pendingMessage.onProgress(progress, status);
            }
            break;

          case 'done':
            if (text !== undefined && confidence !== undefined) {
              pendingMessage.resolve({ text, confidence });
              this.pendingMessages.delete(latestMessageId);
            }
            break;

          case 'error': {
            const errorMessage = error || 'Error desconocido en OCR';
            pendingMessage.reject(new Error(errorMessage));
            this.pendingMessages.delete(latestMessageId);
            break;
          }
        }
      };

      this.worker.onerror = (error) => {
        // Rechazar todos los mensajes pendientes
        this.pendingMessages.forEach(({ reject }) => {
          reject(new Error(`Worker error: ${error.message}`));
        });
        this.pendingMessages.clear();
      };

    } catch (error) {
      throw new Error(`Error creando worker OCR: ${error}`);
    }
  }

  async recognize(
    image: ImageBitmap | Blob | URL,
    onProgress?: OCRProgressCallback
  ): Promise<OCRResult> {
    if (!this.worker) {
      throw new Error('Worker OCR no está inicializado');
    }

    const messageId = ++this.messageId;

    return new Promise<OCRResult>((resolve, reject) => {
      // Guardar la promesa pendiente
      this.pendingMessages.set(messageId, { resolve, reject, onProgress });

      // Enviar mensaje al worker
      const message: OCRWorkerMessage = {
        type: 'recognize',
        payload: {
          image,
          lang: 'spa'
        }
      };

      this.worker!.postMessage(message);
    });
  }

  cancel(): void {
    if (this.worker) {
      const message: OCRWorkerMessage = { type: 'cancel' };
      this.worker.postMessage(message);
    }

    // Rechazar todos los mensajes pendientes
    this.pendingMessages.forEach(({ reject }) => {
      reject(new Error('Operación OCR cancelada'));
    });
    this.pendingMessages.clear();
  }

  terminate(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }

    // Rechazar todos los mensajes pendientes
    this.pendingMessages.forEach(({ reject }) => {
      reject(new Error('Worker OCR terminado'));
    });
    this.pendingMessages.clear();
  }
}

// Factory function para crear instancia del proxy OCR
export const createOcrProxy = (): OcrProxy => {
  return new OcrProxy();
};
