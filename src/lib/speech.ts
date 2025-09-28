// Sistema de síntesis de voz (TTS) con gestión completa de voces y casos de Safari
// Este archivo mantiene compatibilidad con el código existente
import { Capacitor } from '@capacitor/core';
import { androidTTSManager } from './androidTTS';

// Tipos TypeScript para el sistema de voz
export interface VoiceOptions {
  voice?: SpeechSynthesisVoice;
  rate?: number;
  pitch?: number;
  volume?: number;
  lang?: string;
}

export interface SpeechCallbacks {
  onboundary?: (event: SpeechSynthesisEvent) => void;
  onend?: () => void;
  onerror?: (event: SpeechSynthesisErrorEvent) => void;
  onstart?: () => void;
  onpause?: () => void;
  onresume?: () => void;
}

export interface ParagraphOptions extends VoiceOptions {
  startIndex?: number;
  onboundary?: (currentIndex: number, total: number) => void;
  onend?: () => void;
  onerror?: (event: SpeechSynthesisErrorEvent) => void;
}

export interface VoiceInfo {
  voice: SpeechSynthesisVoice;
  locale: string;
  name: string;
  isDefault: boolean;
}

// Clase principal del gestor de voz
class SpeechManager {
  private isSpeaking = false;
  private isPaused = false;
  // private currentUtterance: SpeechSynthesisUtterance | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  private voicesLoaded = false;
  private voicesChangedHandler: (() => void) | null = null;

  constructor() {
    this.initializeVoices();
  }

  /**
   * Inicializa el sistema de voces con manejo de Safari
   */
  private initializeVoices(): void {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported');
      return;
    }

    // Safari requiere una interacción del usuario antes de cargar voces
    this.loadVoices();

    // Listener para cambios en las voces
    this.voicesChangedHandler = () => {
      this.loadVoices();
    };

    window.speechSynthesis.addEventListener('voiceschanged', this.voicesChangedHandler);
  }

  /**
   * Carga las voces disponibles con reintento
   */
  private loadVoices(): void {
    const voices = window.speechSynthesis.getVoices();
    
    if (voices.length > 0) {
      this.voices = voices;
      this.voicesLoaded = true;
      console.log(`Loaded ${voices.length} voices`);
    } else {
      // Safari: reintentar después de un breve delay
      setTimeout(() => {
        const retryVoices = window.speechSynthesis.getVoices();
        if (retryVoices.length > 0) {
          this.voices = retryVoices;
          this.voicesLoaded = true;
          console.log(`Loaded ${retryVoices.length} voices (retry)`);
        }
      }, 100);
    }
  }

  /**
   * Lista voces disponibles filtradas por locale
   * @param localeStartsWith - Prefijo del locale (default: 'es')
   * @returns Array de información de voces
   */
  listVoices(localeStartsWith: string = 'es'): VoiceInfo[] {
    if (!this.voicesLoaded) {
      this.loadVoices();
    }

    return this.voices
      .filter(voice => voice.lang.startsWith(localeStartsWith))
      .map(voice => ({
        voice,
        locale: voice.lang,
        name: voice.name,
        isDefault: voice.default
      }))
      .sort((a, b) => {
        // Priorizar voces por defecto y luego por nombre
        if (a.isDefault && !b.isDefault) return -1;
        if (!a.isDefault && b.isDefault) return 1;
        return a.name.localeCompare(b.name);
      });
  }

  /**
   * Habla texto con cancelación automática si ya hay algo hablando
   * @param text - Texto a hablar
   * @param options - Opciones de voz
   * @param callbacks - Callbacks de eventos
   */
  speak(
    text: string, 
    options: VoiceOptions = {}, 
    callbacks: SpeechCallbacks = {}
  ): Promise<void> {
    // Si estamos en Android, usar el sistema Android optimizado
    if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
      console.log('📢 SpeechManager: Usando sistema Android TTS');
        return androidTTSManager.speak(text, {
          rate: options.rate,
          pitch: options.pitch,
          volume: options.volume,
          lang: options.lang,
          voice: options.voice?.name
        }, {
          onStart: callbacks.onstart,
          onEnd: callbacks.onend,
          onError: () => callbacks.onerror?.(new SpeechSynthesisErrorEvent('error', { error: 'network', utterance: new SpeechSynthesisUtterance('') })),
          onPause: callbacks.onpause,
          onResume: callbacks.onresume
        });
    }

    // Para otros plataformas, usar el sistema original
    return this.speakOriginal(text, options, callbacks);
  }

  /**
   * Función original de speak para compatibilidad
   */
  private async speakOriginal(
    text: string, 
    options: VoiceOptions = {}, 
    callbacks: SpeechCallbacks = {}
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!('speechSynthesis' in window)) {
        reject(new Error('Speech synthesis not supported'));
        return;
      }

      // Cancelar cualquier síntesis en curso
      this.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Configurar opciones
      utterance.rate = options.rate ?? 1;
      utterance.pitch = options.pitch ?? 1;
      utterance.volume = options.volume ?? 1;
      utterance.lang = options.lang ?? 'es-ES';

      // Seleccionar voz
      if (options.voice) {
        utterance.voice = options.voice;
      } else {
        // Buscar voz por defecto en español
        const spanishVoices = this.listVoices('es');
        if (spanishVoices.length > 0) {
          utterance.voice = spanishVoices[0].voice;
        }
      }

      // Configurar eventos
      utterance.onstart = () => {
        this.isSpeaking = true;
        this.isPaused = false;
        // this.currentUtterance = utterance;
        callbacks.onstart?.();
      };

      utterance.onend = () => {
        this.isSpeaking = false;
        this.isPaused = false;
        // this.currentUtterance = null;
        callbacks.onend?.();
        resolve();
      };

      utterance.onerror = (event) => {
        this.isSpeaking = false;
        this.isPaused = false;
        // this.currentUtterance = null;
        callbacks.onerror?.(event);
        reject(new Error(`Speech synthesis error: ${event.error}`));
      };

      utterance.onpause = () => {
        this.isPaused = true;
        callbacks.onpause?.();
      };

      utterance.onresume = () => {
        this.isPaused = false;
        callbacks.onresume?.();
      };

      utterance.onboundary = (event) => {
        callbacks.onboundary?.(event);
      };

      // Safari: asegurar que las voces estén cargadas
      if (!this.voicesLoaded) {
        this.loadVoices();
      }

      // Iniciar síntesis
      window.speechSynthesis.speak(utterance);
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
   * Habla párrafos secuencialmente con emisión de índice actual
   * @param paragraphs - Array de párrafos
   * @param startIndex - Índice de inicio (default: 0)
   * @param options - Opciones de voz y callbacks
   */
  async speakParagraphs(
    paragraphs: string[], 
    startIndex: number = 0, 
    options: ParagraphOptions = {}
  ): Promise<void> {
    if (!paragraphs.length) {
      return;
    }

    const { onboundary, onend, onerror, ...voiceOptions } = options;
    const total = paragraphs.length;

    for (let i = startIndex; i < paragraphs.length; i++) {
      const paragraph = paragraphs[i];
      
      if (!paragraph.trim()) {
        continue;
      }

      try {
        await this.speak(paragraph, voiceOptions, {
          onboundary: () => {
            // Emitir índice actual en cada boundary
            onboundary?.(i, total);
          },
          onend: () => {
            // Emitir índice al final de cada párrafo
            onboundary?.(i, total);
          },
          onerror: (event) => {
            onerror?.(event);
            throw new Error(`Error in paragraph ${i}: ${event.error}`);
          }
        });
      } catch (error) {
        console.error(`Error speaking paragraph ${i}:`, error);
        if (onerror) {
          onerror(error as SpeechSynthesisErrorEvent);
        }
        break;
      }
    }

    onend?.();
  }

  /**
   * Obtiene el estado actual del sistema de voz
   */
  getState() {
    return {
      isSpeaking: this.isSpeaking,
      isPaused: this.isPaused,
      voicesLoaded: this.voicesLoaded,
      voicesCount: this.voices.length
    };
  }

  /**
   * Verifica si el sistema está hablando
   */
  isCurrentlySpeaking(): boolean {
    return this.isSpeaking;
  }

  /**
   * Verifica si el sistema está pausado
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
   * @param name - Nombre de la voz
   * @returns Voz encontrada o null
   */
  findVoiceByName(name: string): SpeechSynthesisVoice | null {
    return this.voices.find(voice => voice.name === name) || null;
  }

  /**
   * Obtiene la voz por defecto para un locale específico
   * @param locale - Locale (ej: 'es-ES')
   * @returns Voz por defecto o null
   */
  getDefaultVoice(locale: string = 'es-ES'): SpeechSynthesisVoice | null {
    return this.voices.find(voice => 
      voice.lang === locale && voice.default
    ) || this.voices.find(voice => 
      voice.lang.startsWith(locale.split('-')[0])
    ) || null;
  }

  /**
   * Limpia recursos y listeners
   */
  destroy(): void {
    this.cancel();
    
    if (this.voicesChangedHandler) {
      window.speechSynthesis.removeEventListener('voiceschanged', this.voicesChangedHandler);
      this.voicesChangedHandler = null;
    }
  }
}

// Instancia singleton exportada
export const speechManager = new SpeechManager();

// Detectar si estamos en Capacitor y usar el sistema apropiado
// const isCapacitor = (): boolean => {
//   return !!(window as any).Capacitor?.isNativePlatform();
// };

// Funciones de utilidad exportadas
export const listVoices = (localeStartsWith: string = 'es') => 
  speechManager.listVoices(localeStartsWith);

export const speak = (
  text: string, 
  options: VoiceOptions = {}, 
  callbacks: SpeechCallbacks = {}
) => speechManager.speak(text, options, callbacks);

export const pause = () => speechManager.pause();
export const resume = () => speechManager.resume();
export const cancel = () => speechManager.cancel();

export const speakParagraphs = (
  paragraphs: string[], 
  startIndex: number = 0, 
  options: ParagraphOptions = {}
) => speechManager.speakParagraphs(paragraphs, startIndex, options);

// Tipos adicionales para compatibilidad
// export type { SpeechSynthesisVoice, SpeechSynthesisUtterance, SpeechSynthesisEvent, SpeechSynthesisErrorEvent };
