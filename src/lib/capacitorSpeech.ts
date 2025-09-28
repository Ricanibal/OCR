// Wrapper para síntesis de voz con soporte para Capacitor y APIs nativas
import { isCapacitor } from './capacitorCamera';

export interface SpeechOptions {
  rate?: number;
  pitch?: number;
  volume?: number;
  lang?: string;
  voice?: string;
}

export interface SpeechCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: string) => void;
  onPause?: () => void;
  onResume?: () => void;
  onBoundary?: (event: any) => void;
}

/**
 * Detecta si estamos en un entorno Capacitor (app nativa)
 */
export const isNativePlatform = (): boolean => {
  return isCapacitor();
};

/**
 * Detecta si estamos en iOS
 */
export const isIOS = (): boolean => {
  return isNativePlatform() && /iPad|iPhone|iPod/.test(navigator.userAgent);
};

/**
 * Detecta si estamos en Android
 */
export const isAndroid = (): boolean => {
  return isNativePlatform() && /Android/.test(navigator.userAgent);
};

/**
 * Clase principal para gestión de síntesis de voz
 */
class CapacitorSpeechManager {
  private isSpeaking = false;
  private isPaused = false;
  // private currentUtterance: SpeechSynthesisUtterance | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  private voicesLoaded = false;

  constructor() {
    this.initializeVoices();
  }

  /**
   * Inicializa el sistema de voces
   */
  private initializeVoices(): void {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported');
      return;
    }

    this.loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      this.loadVoices();
    });
  }

  /**
   * Carga las voces disponibles
   */
  private loadVoices(): void {
    const voices = window.speechSynthesis.getVoices();
    
    if (voices.length > 0) {
      this.voices = voices;
      this.voicesLoaded = true;
      console.log(`📢 CapacitorSpeech: Loaded ${voices.length} voices`);
    } else {
      // Reintentar después de un breve delay (especialmente para Safari)
      setTimeout(() => {
        const retryVoices = window.speechSynthesis.getVoices();
        if (retryVoices.length > 0) {
          this.voices = retryVoices;
          this.voicesLoaded = true;
          console.log(`📢 CapacitorSpeech: Loaded ${retryVoices.length} voices (retry)`);
        }
      }, 100);
    }
  }

  /**
   * Lista voces disponibles filtradas por idioma
   */
  listVoices(langStartsWith: string = 'es'): SpeechSynthesisVoice[] {
    if (!this.voicesLoaded) {
      this.loadVoices();
    }

    return this.voices
      .filter(voice => voice.lang.startsWith(langStartsWith))
      .sort((a, b) => {
        if (a.default && !b.default) return -1;
        if (!a.default && b.default) return 1;
        return a.name.localeCompare(b.name);
      });
  }

  /**
   * Habla texto usando el método apropiado
   */
  async speak(
    text: string, 
    options: SpeechOptions = {}, 
    callbacks: SpeechCallbacks = {}
  ): Promise<void> {
    if (!('speechSynthesis' in window)) {
      callbacks.onError?.('Speech synthesis not supported');
      throw new Error('Speech synthesis not supported');
    }

    // Cancelar cualquier síntesis en curso
    this.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Configurar opciones
    utterance.rate = options.rate ?? 1.0;
    utterance.pitch = options.pitch ?? 1.0;
    utterance.volume = options.volume ?? 1.0;
    utterance.lang = options.lang ?? 'es-ES';

    // Seleccionar voz
    if (options.voice) {
      const selectedVoice = this.voices.find(v => v.name === options.voice);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    } else {
      // Buscar voz por defecto en español
      const spanishVoices = this.listVoices('es');
      if (spanishVoices.length > 0) {
        utterance.voice = spanishVoices[0];
      }
    }

    // Configurar eventos
    utterance.onstart = () => {
      this.isSpeaking = true;
      this.isPaused = false;
      // this.currentUtterance = utterance;
      console.log('📢 CapacitorSpeech: Speech started');
      callbacks.onStart?.();
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this.isPaused = false;
      // this.currentUtterance = null;
      console.log('📢 CapacitorSpeech: Speech ended');
      callbacks.onEnd?.();
    };

    utterance.onerror = (event) => {
      this.isSpeaking = false;
      this.isPaused = false;
      // this.currentUtterance = null;
      console.error('📢 CapacitorSpeech: Speech error:', event.error);
      callbacks.onError?.(event.error);
    };

    utterance.onpause = () => {
      this.isPaused = true;
      console.log('📢 CapacitorSpeech: Speech paused');
      callbacks.onPause?.();
    };

    utterance.onresume = () => {
      this.isPaused = false;
      console.log('📢 CapacitorSpeech: Speech resumed');
      callbacks.onResume?.();
    };

    utterance.onboundary = (event) => {
      callbacks.onBoundary?.(event);
    };

    // Safari: asegurar que las voces estén cargadas
    if (!this.voicesLoaded) {
      this.loadVoices();
    }

    // Iniciar síntesis
    window.speechSynthesis.speak(utterance);

    return new Promise((resolve, reject) => {
      utterance.onend = () => {
        this.isSpeaking = false;
        this.isPaused = false;
        // this.currentUtterance = null;
        callbacks.onEnd?.();
        resolve();
      };

      utterance.onerror = (event) => {
        this.isSpeaking = false;
        this.isPaused = false;
        // this.currentUtterance = null;
        callbacks.onError?.(event.error);
        reject(new Error(event.error));
      };
    });
  }

  /**
   * Pausa la síntesis actual
   */
  pause(): void {
    if (this.isSpeaking && !this.isPaused) {
      window.speechSynthesis.pause();
    }
  }

  /**
   * Reanuda la síntesis pausada
   */
  resume(): void {
    if (this.isSpeaking && this.isPaused) {
      window.speechSynthesis.resume();
    }
  }

  /**
   * Cancela la síntesis actual
   */
  cancel(): void {
    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.isPaused = false;
      // this.currentUtterance = null;
    }
  }

  /**
   * Habla párrafos secuencialmente
   */
  async speakParagraphs(
    paragraphs: string[], 
    startIndex: number = 0, 
    options: SpeechOptions = {},
    callbacks: SpeechCallbacks & {
      onParagraphStart?: (index: number, total: number) => void;
      onParagraphEnd?: (index: number, total: number) => void;
    } = {}
  ): Promise<void> {
    if (!paragraphs.length) {
      return;
    }

    const total = paragraphs.length;

    for (let i = startIndex; i < paragraphs.length; i++) {
      const paragraph = paragraphs[i];
      
      if (!paragraph.trim()) {
        continue;
      }

      try {
        callbacks.onParagraphStart?.(i, total);
        
        await this.speak(paragraph, options, {
          onStart: callbacks.onStart,
          onEnd: () => {
            callbacks.onParagraphEnd?.(i, total);
            callbacks.onEnd?.();
          },
          onError: callbacks.onError,
          onPause: callbacks.onPause,
          onResume: callbacks.onResume,
          onBoundary: callbacks.onBoundary
        });
      } catch (error) {
        console.error(`📢 CapacitorSpeech: Error speaking paragraph ${i}:`, error);
        callbacks.onError?.(`Error in paragraph ${i}: ${error}`);
        break;
      }
    }
  }

  /**
   * Obtiene el estado actual
   */
  getState() {
    return {
      isSpeaking: this.isSpeaking,
      isPaused: this.isPaused,
      voicesLoaded: this.voicesLoaded,
      voicesCount: this.voices.length,
      platform: isNativePlatform() ? 'native' : 'web',
      isIOS: isIOS(),
      isAndroid: isAndroid()
    };
  }

  /**
   * Verifica si está hablando actualmente
   */
  isCurrentlySpeaking(): boolean {
    return this.isSpeaking;
  }

  /**
   * Verifica si está pausado actualmente
   */
  isCurrentlyPaused(): boolean {
    return this.isPaused;
  }

  /**
   * Verifica si la síntesis de voz está soportada
   */
  isSupported(): boolean {
    return 'speechSynthesis' in window;
  }

  /**
   * Obtiene todas las voces disponibles
   */
  getAllVoices(): SpeechSynthesisVoice[] {
    return [...this.voices];
  }

  /**
   * Busca una voz específica por nombre
   */
  findVoiceByName(name: string): SpeechSynthesisVoice | null {
    return this.voices.find(voice => voice.name === name) || null;
  }

  /**
   * Obtiene la voz por defecto para un idioma específico
   */
  getDefaultVoice(lang: string = 'es-ES'): SpeechSynthesisVoice | null {
    return this.voices.find(voice => 
      voice.lang === lang && voice.default
    ) || this.voices.find(voice => 
      voice.lang.startsWith(lang.split('-')[0])
    ) || null;
  }
}

// Instancia singleton exportada
export const capacitorSpeechManager = new CapacitorSpeechManager();

// Funciones de utilidad exportadas
export const listVoices = (langStartsWith: string = 'es') => 
  capacitorSpeechManager.listVoices(langStartsWith);

export const speak = (
  text: string, 
  options: SpeechOptions = {}, 
  callbacks: SpeechCallbacks = {}
) => capacitorSpeechManager.speak(text, options, callbacks);

export const pause = () => capacitorSpeechManager.pause();
export const resume = () => capacitorSpeechManager.resume();
export const cancel = () => capacitorSpeechManager.cancel();

export const speakParagraphs = (
  paragraphs: string[], 
  startIndex: number = 0, 
  options: SpeechOptions = {},
  callbacks: SpeechCallbacks & {
    onParagraphStart?: (index: number, total: number) => void;
    onParagraphEnd?: (index: number, total: number) => void;
  } = {}
) => capacitorSpeechManager.speakParagraphs(paragraphs, startIndex, options, callbacks);

export const getSpeechState = () => capacitorSpeechManager.getState();
export const isSpeaking = () => capacitorSpeechManager.isCurrentlySpeaking();
export const isPaused = () => capacitorSpeechManager.isCurrentlyPaused();
export const isSupported = () => capacitorSpeechManager.isSupported();
