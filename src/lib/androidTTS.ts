// Sistema de síntesis de voz simplificado para Android
import { Capacitor } from '@capacitor/core';

export interface AndroidTTSOptions {
  rate?: number;
  pitch?: number;
  volume?: number;
  lang?: string;
  voice?: string;
}

export interface AndroidTTSCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: string) => void;
  onPause?: () => void;
  onResume?: () => void;
}

/**
 * Clase principal para gestión de TTS en Android
 */
class AndroidTTSManager {
  private isSpeaking = false;
  private isPaused = false;
  private isAndroid = false;
  private shouldStop = false;

  constructor() {
    this.isAndroid = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
    console.log('📢 AndroidTTS: Inicializado para plataforma:', Capacitor.getPlatform());
  }

  /**
   * Habla texto usando el plugin de Capacitor TextToSpeech
   */
  async speak(
    text: string,
    options: AndroidTTSOptions = {},
    callbacks: AndroidTTSCallbacks = {}
  ): Promise<void> {
    try {
      console.log('📢 AndroidTTS: Iniciando síntesis de voz...');
      console.log('📢 Texto:', text.substring(0, 50) + '...');
      console.log('📢 Opciones:', options);

      this.cancel(); // Cancelar cualquier síntesis en curso
      this.shouldStop = false; // Resetear el flag de stop

      if (this.isAndroid) {
        console.log('📢 AndroidTTS: Usando plugin nativo de Capacitor...');
        
        // Importar dinámicamente el plugin de TextToSpeech
        const { TextToSpeech } = await import('@capacitor-community/text-to-speech');
        
        this.isSpeaking = true;
        this.isPaused = false;
        callbacks.onStart?.();

        console.log('📢 AndroidTTS: Configurando parámetros...');
        
        // Configurar parámetros de síntesis
        const ttsOptions = {
          text: text,
          lang: options.lang || 'es-ES',
          rate: options.rate || 1.0,
          pitch: options.pitch || 1.0,
          volume: options.volume || 1.0
        };

        console.log('📢 AndroidTTS: Parámetros configurados:', ttsOptions);

        // Dividir el texto en fragmentos para permitir cancelación
        const textFragments = this.splitTextIntoFragments(text, 100); // Dividir en fragmentos de ~100 caracteres
        
        for (let i = 0; i < textFragments.length; i++) {
          // Verificar si se debe detener antes de cada fragmento
          if (this.shouldStop) {
            console.log('📢 AndroidTTS: Síntesis cancelada por usuario');
            break;
          }
          
          const fragment = textFragments[i];
          console.log(`📢 AndroidTTS: Reproduciendo fragmento ${i + 1}/${textFragments.length}: ${fragment.substring(0, 30)}...`);
          
          // Ejecutar síntesis del fragmento
          await TextToSpeech.speak({
            ...ttsOptions,
            text: fragment
          });
          
          // Pequeña pausa entre fragmentos para permitir cancelación
          if (i < textFragments.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 100));
          }
        }

        console.log('📢 AndroidTTS: Síntesis completada');
        
        this.isSpeaking = false;
        callbacks.onEnd?.();

      } else {
        console.log('📢 AndroidTTS: Usando Web Speech API...');
        
        // Fallback a Web Speech API para web
        return new Promise((resolve, reject) => {
          if (!('speechSynthesis' in window)) {
            reject(new Error('Speech synthesis not supported'));
            return;
          }

          const utterance = new SpeechSynthesisUtterance(text);
          utterance.rate = options.rate ?? 1;
          utterance.pitch = options.pitch ?? 1;
          utterance.volume = options.volume ?? 1;
          utterance.lang = options.lang ?? 'es-ES';

          utterance.onstart = () => {
            this.isSpeaking = true;
            this.isPaused = false;
            callbacks.onStart?.();
          };

          utterance.onend = () => {
            this.isSpeaking = false;
            this.isPaused = false;
            callbacks.onEnd?.();
            resolve();
          };

          utterance.onerror = (event) => {
            this.isSpeaking = false;
            this.isPaused = false;
            callbacks.onError?.(event.error);
            reject(new Error(`Speech synthesis error: ${event.error}`));
          };

          utterance.onpause = () => {
            this.isPaused = true;
            callbacks.onPause?.();
          };

          utterance.onresume = () => {
            this.isPaused = false;
            callbacks.onResume?.();
          };

          window.speechSynthesis.speak(utterance);
        });
      }

    } catch (error) {
      console.error('❌ AndroidTTS: Error en síntesis:', error);
      
      this.isSpeaking = false;
      this.isPaused = false;
      
      let errorMessage = 'Error desconocido en síntesis de voz';
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      callbacks.onError?.(errorMessage);
      throw error;
    }
  }

  /**
   * Pausa la síntesis actual
   */
  pause(): void {
    if (this.isSpeaking && !this.isPaused) {
      console.log('📢 AndroidTTS: Pausando síntesis...');
      
      if (this.isAndroid) {
        // Para Android, el plugin no tiene pause, usar Web Speech API como fallback
        console.log('📢 AndroidTTS: Pausa no soportada en plugin nativo, usando Web Speech API');
        window.speechSynthesis.pause();
      } else {
        // Para web, usar Web Speech API
        window.speechSynthesis.pause();
      }
      
      this.isPaused = true;
    }
  }

  /**
   * Reanuda la síntesis pausada
   */
  resume(): void {
    if (this.isSpeaking && this.isPaused) {
      console.log('📢 AndroidTTS: Reanudando síntesis...');
      
      if (this.isAndroid) {
        // Para Android, el plugin no tiene resume, usar Web Speech API como fallback
        console.log('📢 AndroidTTS: Resume no soportado en plugin nativo, usando Web Speech API');
        window.speechSynthesis.resume();
      } else {
        // Para web, usar Web Speech API
        window.speechSynthesis.resume();
      }
      
      this.isPaused = false;
    }
  }

  /**
   * Divide el texto en fragmentos más pequeños para permitir cancelación
   */
  private splitTextIntoFragments(text: string, maxLength: number): string[] {
    if (text.length <= maxLength) {
      return [text];
    }
    
    const fragments: string[] = [];
    const sentences = text.split(/[.!?]+/);
    let currentFragment = '';
    
    for (const sentence of sentences) {
      const trimmedSentence = sentence.trim();
      if (!trimmedSentence) continue;
      
      // Si agregar esta oración excedería el límite, guardar el fragmento actual
      if (currentFragment.length + trimmedSentence.length + 1 > maxLength && currentFragment.length > 0) {
        fragments.push(currentFragment.trim());
        currentFragment = trimmedSentence;
      } else {
        currentFragment += (currentFragment ? '. ' : '') + trimmedSentence;
      }
    }
    
    // Agregar el último fragmento si no está vacío
    if (currentFragment.trim()) {
      fragments.push(currentFragment.trim());
    }
    
    return fragments.length > 0 ? fragments : [text];
  }

  /**
   * Cancela la síntesis actual
   */
  cancel(): void {
    if (this.isSpeaking) {
      console.log('📢 AndroidTTS: Cancelando síntesis...');
      
      // Establecer flag para detener la síntesis
      this.shouldStop = true;
      
      if (this.isAndroid) {
        // Para Android, el plugin no tiene stop nativo, pero podemos usar el flag
        console.log('📢 AndroidTTS: Usando flag de cancelación para Android');
      } else {
        // Para web, usar Web Speech API
        window.speechSynthesis.cancel();
      }
      
      this.isSpeaking = false;
      this.isPaused = false;
    }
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
   * Obtiene el estado actual del sistema
   */
  getState() {
    return {
      isSpeaking: this.isSpeaking,
      isPaused: this.isPaused,
      isAndroid: this.isAndroid,
      platform: Capacitor.getPlatform()
    };
  }

  /**
   * Lista voces disponibles (simplificado para Android)
   */
  async listVoices(): Promise<any[]> {
    try {
      if (this.isAndroid) {
        console.log('📢 AndroidTTS: Obteniendo voces de Android...');
        // El plugin no tiene getVoices, usar Web Speech API como fallback
        console.log('📢 AndroidTTS: getVoices no soportado en plugin nativo, usando Web Speech API');
        return window.speechSynthesis.getVoices();
      } else {
        // Para web, usar Web Speech API
        return window.speechSynthesis.getVoices();
      }
    } catch (error) {
      console.error('❌ AndroidTTS: Error obteniendo voces:', error);
      return [];
    }
  }

  /**
   * Verifica si el sistema está soportado
   */
  isSupported(): boolean {
    if (this.isAndroid) {
      return true; // Asumir que está soportado si estamos en Android
    }
    return 'speechSynthesis' in window;
  }
}

// Instancia singleton exportada
export const androidTTSManager = new AndroidTTSManager();

// Funciones de utilidad exportadas
export const speak = (
  text: string,
  options: AndroidTTSOptions = {},
  callbacks: AndroidTTSCallbacks = {}
) => androidTTSManager.speak(text, options, callbacks);

export const pause = () => androidTTSManager.pause();
export const resume = () => androidTTSManager.resume();
export const cancel = () => androidTTSManager.cancel();
export const isCurrentlySpeaking = () => androidTTSManager.isCurrentlySpeaking();
export const isCurrentlyPaused = () => androidTTSManager.isCurrentlyPaused();
export const getState = () => androidTTSManager.getState();
export const listVoices = () => androidTTSManager.listVoices();
export const isSupported = () => androidTTSManager.isSupported();