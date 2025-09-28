import Dexie, { Table } from 'dexie';

// Interfaces para el almacenamiento
interface OCRRecord {
  id?: number;
  timestamp: Date;
  imageData: string; // Base64 o URL
  extractedText: string;
  confidence: number;
  language: string;
  processingTime: number;
  tags?: string[];
  metadata?: Record<string, unknown>;
}

interface AppSettings {
  id?: number;
  key: string;
  value: unknown;
  updatedAt: Date;
}

interface UserPreferences {
  id?: number;
  ocrLanguage: string;
  ttsVoice: string;
  ttsRate: number;
  ttsPitch: number;
  ttsVolume: number;
  theme: 'light' | 'dark' | 'auto';
  fontSize: 'small' | 'medium' | 'large';
  highContrast: boolean;
  autoSave: boolean;
  maxHistoryItems: number;
}

// Base de datos IndexedDB
class AppDatabase extends Dexie {
  ocrRecords!: Table<OCRRecord>;
  appSettings!: Table<AppSettings>;
  userPreferences!: Table<UserPreferences>;

  constructor() {
    super('OCRTTSTAppDB');
    
    this.version(1).stores({
      ocrRecords: '++id, timestamp, language, confidence, tags',
      appSettings: '++id, key, updatedAt',
      userPreferences: '++id'
    });
  }
}

const db = new AppDatabase();

// Clase principal para gestión de almacenamiento
class StorageManager {
  // Métodos para OCR Records
  async saveOCRRecord(record: Omit<OCRRecord, 'id'>): Promise<number> {
    return await db.ocrRecords.add(record as OCRRecord);
  }

  async getOCRRecords(limit: number = 50): Promise<OCRRecord[]> {
    return await db.ocrRecords
      .orderBy('timestamp')
      .reverse()
      .limit(limit)
      .toArray();
  }

  async getOCRRecord(id: number): Promise<OCRRecord | undefined> {
    return await db.ocrRecords.get(id);
  }

  async updateOCRRecord(id: number, updates: Partial<OCRRecord>): Promise<void> {
    await db.ocrRecords.update(id, updates);
  }

  async deleteOCRRecord(id: number): Promise<void> {
    await db.ocrRecords.delete(id);
  }

  async searchOCRRecords(query: string): Promise<OCRRecord[]> {
    return await db.ocrRecords
      .filter(record => {
        const textMatch = record.extractedText.toLowerCase().includes(query.toLowerCase());
        const tagMatch = record.tags ? record.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase())) : false;
        return textMatch || tagMatch;
      })
      .toArray();
  }

  async getOCRRecordsByLanguage(language: string): Promise<OCRRecord[]> {
    return await db.ocrRecords
      .where('language')
      .equals(language)
      .toArray();
  }

  async clearOldRecords(daysOld: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);
    
    return await db.ocrRecords
      .where('timestamp')
      .below(cutoffDate)
      .delete();
  }

  // Métodos para App Settings
  async setSetting(key: string, value: unknown): Promise<void> {
    const existing = await db.appSettings.where('key').equals(key).first();
    
    if (existing) {
      await db.appSettings.update(existing.id!, { value, updatedAt: new Date() });
    } else {
      await db.appSettings.add({ key, value, updatedAt: new Date() });
    }
  }

  async getSetting(key: string, defaultValue?: unknown): Promise<unknown> {
    const setting = await db.appSettings.where('key').equals(key).first();
    return setting ? setting.value : defaultValue;
  }

  async getAllSettings(): Promise<Record<string, unknown>> {
    const settings = await db.appSettings.toArray();
    return settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {} as Record<string, unknown>);
  }

  async deleteSetting(key: string): Promise<void> {
    await db.appSettings.where('key').equals(key).delete();
  }

  // Métodos para User Preferences
  async saveUserPreferences(preferences: Partial<UserPreferences>): Promise<void> {
    const existing = await db.userPreferences.limit(1).first();
    
    if (existing) {
      await db.userPreferences.update(existing.id!, preferences);
    } else {
      await db.userPreferences.add(preferences as UserPreferences);
    }
  }

  async getUserPreferences(): Promise<UserPreferences> {
    const preferences = await db.userPreferences.limit(1).first();
    
    if (!preferences) {
      // Crear preferencias por defecto
      const defaultPrefs: UserPreferences = {
        ocrLanguage: 'spa',
        ttsVoice: '',
        ttsRate: 1,
        ttsPitch: 1,
        ttsVolume: 1,
        theme: 'light',
        fontSize: 'medium',
        highContrast: false,
        autoSave: true,
        maxHistoryItems: 100
      };
      
      await db.userPreferences.add(defaultPrefs);
      return defaultPrefs;
    }
    
    return preferences;
  }

  // Métodos de utilidad
  async exportData(): Promise<string> {
    const data = {
      ocrRecords: await db.ocrRecords.toArray(),
      appSettings: await db.appSettings.toArray(),
      userPreferences: await db.userPreferences.toArray(),
      exportDate: new Date().toISOString()
    };
    
    return JSON.stringify(data, null, 2);
  }

  async importData(jsonData: string): Promise<void> {
    const data = JSON.parse(jsonData);
    
    await db.transaction('rw', [db.ocrRecords, db.appSettings, db.userPreferences], async () => {
      if (data.ocrRecords) {
        await db.ocrRecords.clear();
        await db.ocrRecords.bulkAdd(data.ocrRecords);
      }
      
      if (data.appSettings) {
        await db.appSettings.clear();
        await db.appSettings.bulkAdd(data.appSettings);
      }
      
      if (data.userPreferences) {
        await db.userPreferences.clear();
        await db.userPreferences.bulkAdd(data.userPreferences);
      }
    });
  }

  async getStorageStats(): Promise<{
    ocrRecordsCount: number;
    totalSize: number;
    oldestRecord?: Date;
    newestRecord?: Date;
  }> {
    const records = await db.ocrRecords.toArray();
    const totalSize = JSON.stringify(records).length;
    
    const timestamps = records.map(r => r.timestamp);
    const oldestRecord = timestamps.length > 0 ? new Date(Math.min(...timestamps.map(d => d.getTime()))) : undefined;
    const newestRecord = timestamps.length > 0 ? new Date(Math.max(...timestamps.map(d => d.getTime()))) : undefined;
    
    return {
      ocrRecordsCount: records.length,
      totalSize,
      oldestRecord,
      newestRecord
    };
  }

  async clearAllData(): Promise<void> {
    await db.transaction('rw', [db.ocrRecords, db.appSettings, db.userPreferences], async () => {
      await db.ocrRecords.clear();
      await db.appSettings.clear();
      await db.userPreferences.clear();
    });
  }
}

// Instancia singleton
export const storageManager = new StorageManager();
export type { OCRRecord, AppSettings, UserPreferences };

