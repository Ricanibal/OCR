import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createOcrProxy, OcrProxy } from '@/lib/utils';
import { summarize, splitParagraphs } from '@/lib/summarizer';
import { speechManager, listVoices } from '@/lib/speech';

// Tipos para los slices del store
export interface ImageSlice {
  image: Blob | undefined;
  setImage: (image: Blob | undefined) => void;
  clearImage: () => void;
}

export interface OCRSlice {
  ocr: {
    status: 'idle' | 'running' | 'done' | 'error';
    progress: number;
    text: string;
    correctedText: string;
    recoveredText: string;
    reconstructedText: string;
    advancedText: string;
    confidence?: number;
    error?: string;
  };
  startOCR: (image: Blob) => Promise<void>;
  cancelOCR: () => void;
  resetOCR: () => void;
}

export interface DocSlice {
  doc: {
    cleanText: string;
    summary: string;
    paragraphs: string[];
    currentParagraph: number;
  };
  setCleanText: (text: string) => void;
  generateSummary: (maxSentences?: number) => void;
  splitIntoParagraphs: () => void;
  setCurrentParagraph: (index: number) => void;
  nextParagraph: () => void;
  previousParagraph: () => void;
  resetDoc: () => void;
}

export interface TTSSlice {
  tts: {
    playing: boolean;
    rate: number;
    pitch: number;
    volume: number;
    voiceId: string | null;
    paused: boolean;
  };
  setTTSRate: (rate: number) => void;
  setTTSPitch: (pitch: number) => void;
  setTTSVolume: (volume: number) => void;
  setTTSVoice: (voiceId: string | null) => void;
  playText: (text: string) => Promise<void>;
  playParagraphs: (paragraphs: string[], startIndex?: number) => Promise<void>;
  pauseTTS: () => void;
  resumeTTS: () => void;
  stopTTS: () => void;
  resetTTS: () => void;
}

export interface A11ySlice {
  a11y: {
    theme: 'default' | 'high-contrast';
    fontScale: number;
  };
  setTheme: (theme: 'default' | 'high-contrast') => void;
  setFontScale: (scale: number) => void;
  resetA11y: () => void;
}

// Store principal que combina todos los slices
export interface AppStore extends ImageSlice, OCRSlice, DocSlice, TTSSlice, A11ySlice {
  // Acciones globales
  resetAll: () => void;
  exportState: () => string;
  importState: (data: string) => void;
}

// Estado inicial
const initialImageState: ImageSlice = {
  image: undefined,
  setImage: () => {},
  clearImage: () => {},
};

const initialOCRState: OCRSlice = {
  ocr: {
    status: 'idle',
    progress: 0,
    text: '',
    correctedText: '',
    recoveredText: '',
    reconstructedText: '',
    advancedText: '',
    confidence: undefined,
    error: undefined,
  },
  startOCR: async () => {},
  cancelOCR: () => {},
  resetOCR: () => {},
};

const initialDocState: DocSlice = {
  doc: {
    cleanText: '',
    summary: '',
    paragraphs: [],
    currentParagraph: 0,
  },
  setCleanText: () => {},
  generateSummary: () => {},
  splitIntoParagraphs: () => {},
  setCurrentParagraph: () => {},
  nextParagraph: () => {},
  previousParagraph: () => {},
  resetDoc: () => {},
};

// Función para cargar configuraciones de TTS guardadas
const loadTTSConfig = () => {
  try {
    const rate = localStorage.getItem('ttsRate');
    const pitch = localStorage.getItem('ttsPitch');
    const volume = localStorage.getItem('ttsVolume');
    const voiceId = localStorage.getItem('ttsVoiceId');
    
    return {
      playing: false,
      rate: rate ? parseFloat(rate) : 1.0,
      pitch: pitch ? parseFloat(pitch) : 1.0,
      volume: volume ? parseFloat(volume) : 0.9,
      voiceId: voiceId || null,
      paused: false,
    };
  } catch (error) {
    console.warn('Error cargando configuración de TTS:', error);
    return {
      playing: false,
      rate: 1.0,
      pitch: 1.0,
      volume: 0.9,
      voiceId: null,
      paused: false,
    };
  }
};

const initialTTSState: TTSSlice = {
  tts: loadTTSConfig(),
  setTTSRate: () => {},
  setTTSPitch: () => {},
  setTTSVolume: () => {},
  setTTSVoice: () => {},
  playText: async () => {},
  playParagraphs: async () => {},
  pauseTTS: () => {},
  resumeTTS: () => {},
  stopTTS: () => {},
  resetTTS: () => {},
};

const initialA11yState: A11ySlice = {
  a11y: {
    theme: 'default',
    fontScale: 1.0,
  },
  setTheme: () => {},
  setFontScale: () => {},
  resetA11y: () => {},
};

// Instancia del proxy OCR (singleton)
let ocrProxy: OcrProxy | null = null;

const getOcrProxy = (): OcrProxy => {
  if (!ocrProxy) {
    ocrProxy = createOcrProxy();
  }
  return ocrProxy;
};

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // === IMAGE SLICE ===
      ...initialImageState,
      setImage: (image: Blob | undefined) => {
        set({ image });
        // Limpiar OCR cuando se cambia la imagen
        get().resetOCR();
      },
      clearImage: () => {
        set({ image: undefined });
        get().resetOCR();
      },

      // === OCR SLICE ===
      ...initialOCRState,
      startOCR: async (image: Blob) => {
        console.log('Store: Iniciando OCR con imagen:', image.size, 'bytes');
        const state = get();
        
        // Cancelar OCR anterior si está corriendo
        if (state.ocr.status === 'running') {
          console.log('Store: Cancelando OCR anterior...');
          state.cancelOCR();
        }

        // Iniciar nuevo OCR
        console.log('Store: Configurando estado inicial...');
        set({
          ocr: {
            status: 'running',
            progress: 0,
            text: '',
            correctedText: '',
            recoveredText: '',
            reconstructedText: '',
            advancedText: '',
            confidence: undefined,
            error: undefined,
          },
        });

        try {
          console.log('Store: Creando proxy OCR...');
          const proxy = getOcrProxy();
          console.log('Store: Proxy creado, iniciando reconocimiento...');
          
          const result = await proxy.recognize(image, (progress) => {
            console.log('Store: Progreso OCR:', progress);
            set((state) => ({
              ocr: {
                ...state.ocr,
                progress,
                status: 'running',
              },
            }));
          });

          console.log('Store: OCR completado:', result);
          set({
            ocr: {
              status: 'done',
              progress: 100,
              text: result.text,
              correctedText: result.correctedText || result.text,
              recoveredText: result.recoveredText || '',
              reconstructedText: result.reconstructedText || result.correctedText || result.text,
              advancedText: result.advancedText || result.reconstructedText || result.correctedText || result.text,
              confidence: result.confidence,
            },
          });

          // Automáticamente procesar el texto avanzado (el más completo)
          console.log('Store: Procesando texto avanzado...');
          const textToProcess = result.advancedText || result.reconstructedText || result.correctedText || result.text;
          get().setCleanText(textToProcess);
          get().splitIntoParagraphs();
          get().generateSummary();

        } catch (error) {
          console.error('Store: Error en OCR:', error);
          const errorMessage = error instanceof Error ? error.message : 'Error desconocido en OCR';
          
          set({
            ocr: {
              status: 'error',
              progress: 0,
              text: '',
              correctedText: '',
              recoveredText: '',
              reconstructedText: '',
              advancedText: '',
              error: errorMessage,
            },
          });
        }
      },

      cancelOCR: () => {
        const proxy = getOcrProxy();
        proxy.cancel();
        
        set({
          ocr: {
            status: 'idle',
            progress: 0,
            text: '',
            correctedText: '',
            recoveredText: '',
            reconstructedText: '',
            advancedText: '',
            error: 'OCR cancelado por el usuario',
          },
        });
      },

      resetOCR: () => {
        set({
          ocr: {
            status: 'idle',
            progress: 0,
            text: '',
            correctedText: '',
            recoveredText: '',
            reconstructedText: '',
            advancedText: '',
            confidence: undefined,
            error: undefined,
          },
        });
      },

      // === DOC SLICE ===
      ...initialDocState,
      setCleanText: (text: string) => {
        set((state) => ({
          doc: {
            ...state.doc,
            cleanText: text,
          },
        }));
      },

      generateSummary: (maxSentences: number = 3) => {
        const state = get();
        if (!state.doc.cleanText.trim()) {
          return;
        }

        try {
          const summary = summarize(state.doc.cleanText, maxSentences);
          set((state) => ({
            doc: {
              ...state.doc,
              summary,
            },
          }));
        } catch (error) {
          console.error('Error generando resumen:', error);
          set((state) => ({
            doc: {
              ...state.doc,
              summary: 'Error al generar resumen',
            },
          }));
        }
      },

      splitIntoParagraphs: () => {
        const state = get();
        if (!state.doc.cleanText.trim()) {
          return;
        }

        try {
          const paragraphs = splitParagraphs(state.doc.cleanText);
          set((state) => ({
            doc: {
              ...state.doc,
              paragraphs,
              currentParagraph: 0,
            },
          }));
        } catch (error) {
          console.error('Error dividiendo párrafos:', error);
          set((state) => ({
            doc: {
              ...state.doc,
              paragraphs: [state.doc.cleanText],
              currentParagraph: 0,
            },
          }));
        }
      },

      setCurrentParagraph: (index: number) => {
        const state = get();
        const maxIndex = state.doc.paragraphs.length - 1;
        const clampedIndex = Math.max(0, Math.min(index, maxIndex));
        
        set((state) => ({
          doc: {
            ...state.doc,
            currentParagraph: clampedIndex,
          },
        }));
      },

      nextParagraph: () => {
        const state = get();
        const nextIndex = state.doc.currentParagraph + 1;
        get().setCurrentParagraph(nextIndex);
      },

      previousParagraph: () => {
        const state = get();
        const prevIndex = state.doc.currentParagraph - 1;
        get().setCurrentParagraph(prevIndex);
      },

      resetDoc: () => {
        set({
          doc: {
            cleanText: '',
            summary: '',
            paragraphs: [],
            currentParagraph: 0,
          },
        });
      },

      // === TTS SLICE ===
      ...initialTTSState,
      setTTSRate: (rate: number) => {
        const clampedRate = Math.max(0.1, Math.min(3.0, rate));
        set((state) => ({
          tts: {
            ...state.tts,
            rate: clampedRate,
          },
        }));
        // Guardar en localStorage
        try {
          localStorage.setItem('ttsRate', clampedRate.toString());
          console.log('TTS Rate guardado:', clampedRate);
        } catch (error) {
          console.error('Error guardando TTS Rate:', error);
        }
      },

      setTTSPitch: (pitch: number) => {
        const clampedPitch = Math.max(0.1, Math.min(3.0, pitch));
        set((state) => ({
          tts: {
            ...state.tts,
            pitch: clampedPitch,
          },
        }));
        // Guardar en localStorage
        try {
          localStorage.setItem('ttsPitch', clampedPitch.toString());
          console.log('TTS Pitch guardado:', clampedPitch);
        } catch (error) {
          console.error('Error guardando TTS Pitch:', error);
        }
      },

      setTTSVolume: (volume: number) => {
        const clampedVolume = Math.max(0.0, Math.min(1.0, volume));
        set((state) => ({
          tts: {
            ...state.tts,
            volume: clampedVolume,
          },
        }));
        // Guardar en localStorage
        try {
          localStorage.setItem('ttsVolume', clampedVolume.toString());
          console.log('TTS Volume guardado:', clampedVolume);
        } catch (error) {
          console.error('Error guardando TTS Volume:', error);
        }
      },

      setTTSVoice: (voiceId: string | null) => {
        set((state) => ({
          tts: {
            ...state.tts,
            voiceId,
          },
        }));
        // Guardar en localStorage
        try {
          localStorage.setItem('ttsVoiceId', voiceId || '');
          console.log('TTS Voice guardado:', voiceId);
        } catch (error) {
          console.error('Error guardando TTS Voice:', error);
        }
      },

      playText: async (text: string) => {
        const state = get();
        
        // Detener reproducción anterior
        if (state.tts.playing) {
          speechManager.cancel();
        }

        set((state) => ({
          tts: {
            ...state.tts,
            playing: true,
            paused: false,
          },
        }));

        try {
          // Buscar voz por ID si está especificada
          let voice = null;
          if (state.tts.voiceId) {
            const voices = listVoices('es');
            voice = voices.find(v => v.voice.voiceURI === state.tts.voiceId)?.voice || null;
          }

          await speechManager.speak(text, {
            rate: state.tts.rate,
            pitch: state.tts.pitch,
            voice: voice || undefined,
          }, {
            onstart: () => {
              set((state) => ({
                tts: {
                  ...state.tts,
                  playing: true,
                  paused: false,
                },
              }));
            },
            onend: () => {
              set((state) => ({
                tts: {
                  ...state.tts,
                  playing: false,
                  paused: false,
                },
              }));
            },
            onpause: () => {
              set((state) => ({
                tts: {
                  ...state.tts,
                  paused: true,
                },
              }));
            },
            onresume: () => {
              set((state) => ({
                tts: {
                  ...state.tts,
                  paused: false,
                },
              }));
            },
            onerror: (error) => {
              console.error('Error TTS:', error);
              set((state) => ({
                tts: {
                  ...state.tts,
                  playing: false,
                  paused: false,
                },
              }));
            },
          });
        } catch (error) {
          console.error('Error reproduciendo texto:', error);
          set((state) => ({
            tts: {
              ...state.tts,
              playing: false,
              paused: false,
            },
          }));
        }
      },

      playParagraphs: async (paragraphs: string[], startIndex: number = 0) => {
        const state = get();
        
        // Detener reproducción anterior
        if (state.tts.playing) {
          speechManager.cancel();
        }

        set((state) => ({
          tts: {
            ...state.tts,
            playing: true,
            paused: false,
          },
        }));

        try {
          // Buscar voz por ID si está especificada
          let voice = null;
          if (state.tts.voiceId) {
            const voices = listVoices('es');
            voice = voices.find(v => v.voice.voiceURI === state.tts.voiceId)?.voice || null;
          }

          await speechManager.speakParagraphs(paragraphs, startIndex, {
            rate: state.tts.rate,
            pitch: state.tts.pitch,
            voice: voice || undefined,
            onboundary: (currentIndex) => {
              // Actualizar párrafo actual en el store
              get().setCurrentParagraph(currentIndex);
            },
            onend: () => {
              set((state) => ({
                tts: {
                  ...state.tts,
                  playing: false,
                  paused: false,
                },
              }));
            },
            onerror: (error) => {
              console.error('Error TTS párrafos:', error);
              set((state) => ({
                tts: {
                  ...state.tts,
                  playing: false,
                  paused: false,
                },
              }));
            },
          });
        } catch (error) {
          console.error('Error reproduciendo párrafos:', error);
          set((state) => ({
            tts: {
              ...state.tts,
              playing: false,
              paused: false,
            },
          }));
        }
      },

      pauseTTS: () => {
        speechManager.pause();
        set((state) => ({
          tts: {
            ...state.tts,
            paused: true,
          },
        }));
      },

      resumeTTS: () => {
        speechManager.resume();
        set((state) => ({
          tts: {
            ...state.tts,
            paused: false,
          },
        }));
      },

      stopTTS: () => {
        speechManager.cancel();
        set((state) => ({
          tts: {
            ...state.tts,
            playing: false,
            paused: false,
          },
        }));
      },

      resetTTS: () => {
        speechManager.cancel();
        set({
          tts: {
            playing: false,
            rate: 1.0,
            pitch: 1.0,
            volume: 0.9,
            voiceId: null,
            paused: false,
          },
        });
      },

      // === A11Y SLICE ===
      ...initialA11yState,
      setTheme: (theme: 'default' | 'high-contrast') => {
        set((state) => ({
          a11y: {
            ...state.a11y,
            theme,
          },
        }));
      },

      setFontScale: (scale: number) => {
        const clampedScale = Math.max(0.5, Math.min(2.0, scale));
        set((state) => ({
          a11y: {
            ...state.a11y,
            fontScale: clampedScale,
          },
        }));
      },

      resetA11y: () => {
        set({
          a11y: {
            theme: 'default',
            fontScale: 1.0,
          },
        });
      },

      // === ACCIONES GLOBALES ===
      resetAll: () => {
        // Detener TTS
        speechManager.cancel();
        
        // Resetear todos los slices
        set({
          ...initialImageState,
          ...initialOCRState,
          ...initialDocState,
          ...initialTTSState,
          ...initialA11yState,
        });
      },

      exportState: () => {
        const state = get();
        return JSON.stringify({
          image: state.image ? 'data:image/jpeg;base64,[BLOB_DATA]' : null,
          ocr: state.ocr,
          doc: state.doc,
          tts: state.tts,
          a11y: state.a11y,
          exportDate: new Date().toISOString(),
        });
      },

      importState: (data: string) => {
        try {
          const imported = JSON.parse(data);
          
          set((state) => ({
            ...state,
            ocr: imported.ocr || state.ocr,
            doc: imported.doc || state.doc,
            tts: imported.tts || state.tts,
            a11y: imported.a11y || state.a11y,
          }));
        } catch (error) {
          console.error('Error importing state:', error);
        }
      },
    }),
    {
      name: 'ocr-tts-app-store',
      // Solo persistir TTS y A11y como se solicitó
      partialize: (state) => ({
        tts: state.tts,
        a11y: state.a11y,
      }),
    }
  )
);

// Selectores útiles para componentes
export const useImageStore = () => useAppStore((state) => ({
  image: state.image,
  setImage: state.setImage,
  clearImage: state.clearImage,
}));

export const useOCRStore = () => useAppStore((state) => ({
  ocr: state.ocr,
  startOCR: state.startOCR,
  cancelOCR: state.cancelOCR,
  resetOCR: state.resetOCR,
}));

export const useDocStore = () => useAppStore((state) => ({
  doc: state.doc,
  setCleanText: state.setCleanText,
  generateSummary: state.generateSummary,
  splitIntoParagraphs: state.splitIntoParagraphs,
  setCurrentParagraph: state.setCurrentParagraph,
  nextParagraph: state.nextParagraph,
  previousParagraph: state.previousParagraph,
  resetDoc: state.resetDoc,
}));

export const useTTSStore = () => useAppStore((state) => ({
  tts: state.tts,
  setTTSRate: state.setTTSRate,
  setTTSPitch: state.setTTSPitch,
  setTTSVolume: state.setTTSVolume,
  setTTSVoice: state.setTTSVoice,
  playText: state.playText,
  playParagraphs: state.playParagraphs,
  pauseTTS: state.pauseTTS,
  resumeTTS: state.resumeTTS,
  stopTTS: state.stopTTS,
  resetTTS: state.resetTTS,
}));

export const useA11yStore = () => useAppStore((state) => ({
  a11y: state.a11y,
  setTheme: state.setTheme,
  setFontScale: state.setFontScale,
  resetA11y: state.resetA11y,
}));