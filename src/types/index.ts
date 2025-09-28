export interface OCRResult {
  text: string;
  confidence: number;
  boundingBoxes?: BoundingBox[];
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  confidence: number;
}

export interface TTSOptions {
  rate?: number;
  pitch?: number;
  volume?: number;
  voice?: SpeechSynthesisVoice;
  lang?: string;
}

export interface AppSettings {
  ocrLanguage: string;
  ttsVoice: string;
  ttsRate: number;
  ttsPitch: number;
  ttsVolume: number;
}

export interface HistoryItem {
  id: string;
  timestamp: Date;
  imageUrl: string;
  extractedText: string;
  confidence: number;
}

export interface AppState {
  settings: AppSettings;
  history: HistoryItem[];
  currentImage: File | null;
  currentText: string;
  isProcessing: boolean;
  error: string | null;
}

