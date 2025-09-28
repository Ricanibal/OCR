import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ocrtts.accesible',
  appName: 'OCR-TTS Accesible 9',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    Camera: {
      permissions: ['camera']
    },
    Filesystem: {
      permissions: ['read', 'write']
    },
    Haptics: {},
    TextToSpeech: {}
  },
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: false
  },
  ios: {
    contentInset: 'automatic',
    scrollEnabled: true,
    backgroundColor: '#ffffff',
    webContentsDebuggingEnabled: false
  }
};

export default config;
