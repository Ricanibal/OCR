// Componente de prueba para TTS en Android
import React, { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { androidTTSManager } from '../lib/androidTTS';
import { useFontSize } from '../lib/fontSize';

export const TTSDebugComponent: React.FC = () => {
  const { currentSize } = useFontSize();
  const [isLoading, setIsLoading] = useState(false);
  const [lastError, setLastError] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  
  // Estilos de fuente accesibles
  const fontStyles = {
    heading: { fontSize: `${Math.min(currentSize.multiplier * 1.5, 32)}px` },
    subheading: { fontSize: `${Math.min(currentSize.multiplier * 1.25, 24)}px` },
    body: { fontSize: `${currentSize.multiplier}px` },
    button: { fontSize: `${Math.min(currentSize.multiplier * 1.1, 20)}px` },
    small: { fontSize: `${Math.max(currentSize.multiplier * 0.8, 12)}px` },
    label: { fontSize: `${currentSize.multiplier}px` },
  };

  const testTTS = async () => {
    try {
      setIsLoading(true);
      setLastError('');
      setStatus('Iniciando prueba de TTS...');

      const platform = Capacitor.getPlatform();
      const isNative = Capacitor.isNativePlatform();
      
      setStatus(`Plataforma: ${platform}, Nativo: ${isNative}`);

      if (isNative && platform === 'android') {
        setStatus('Usando sistema Android TTS...');
        
        await androidTTSManager.speak(
          'Hola, esta es una prueba del sistema de síntesis de voz en Android. Si puedes escuchar este mensaje, el sistema está funcionando correctamente.',
          {
            rate: 1.0,
            pitch: 1.0,
            volume: 1.0,
            lang: 'es-ES'
          },
          {
            onStart: () => {
              setStatus('🔊 Reproduciendo...');
            },
            onEnd: () => {
              setStatus('✅ Reproducción completada');
            },
            onError: (error) => {
              setStatus(`❌ Error: ${error}`);
              setLastError(error);
            }
          }
        );
      } else {
        setStatus('Usando Web Speech API...');
        
        // Fallback a Web Speech API
        const utterance = new SpeechSynthesisUtterance(
          'Hola, esta es una prueba del sistema de síntesis de voz. Si puedes escuchar este mensaje, el sistema está funcionando correctamente.'
        );
        
        utterance.lang = 'es-ES';
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        utterance.onstart = () => setStatus('🔊 Reproduciendo...');
        utterance.onend = () => setStatus('✅ Reproducción completada');
        utterance.onerror = (event) => {
          setStatus(`❌ Error: ${event.error}`);
          setLastError(event.error);
        };
        
        window.speechSynthesis.speak(utterance);
      }

    } catch (error) {
      console.error('❌ TTS Debug: Error:', error);
      setStatus(`❌ Error: ${error}`);
      setLastError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsLoading(false);
    }
  };

  const testVoices = async () => {
    try {
      setStatus('Obteniendo voces disponibles...');
      const voices = await androidTTSManager.listVoices();
      setStatus(`Voces encontradas: ${voices.length}`);
      console.log('📢 Voces disponibles:', voices);
    } catch (error) {
      setStatus(`❌ Error obteniendo voces: ${error}`);
    }
  };

  const getState = () => {
    const state = androidTTSManager.getState();
    setStatus(`Estado: ${JSON.stringify(state)}`);
  };

  return (
    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <h3 
        className="font-bold text-blue-800 mb-4"
        style={fontStyles.subheading}
      >
        🔊 Debug TTS Android
      </h3>
      
      {/* Información de debug */}
      <div className="mb-4 p-3 bg-white border rounded">
        <p className="text-sm">
          <strong>Plataforma:</strong> {Capacitor.getPlatform()}<br/>
          <strong>Nativo:</strong> {Capacitor.isNativePlatform() ? 'Sí' : 'No'}<br/>
          <strong>Soportado:</strong> {androidTTSManager.isSupported() ? 'Sí' : 'No'}
        </p>
      </div>

      {/* Estado actual */}
      {status && (
        <div className="mb-4 p-3 bg-white border rounded">
          <p className="text-sm font-mono">{status}</p>
        </div>
      )}

      {/* Error */}
      {lastError && (
        <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded">
          <p className="text-sm text-red-700">Error: {lastError}</p>
        </div>
      )}

      {/* Botones de prueba */}
      <div className="flex flex-col gap-2">
        <button
          onClick={testTTS}
          disabled={isLoading}
          className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-all duration-300 disabled:opacity-50"
        >
          {isLoading ? 'Probando...' : '🔊 Probar TTS'}
        </button>

        <button
          onClick={testVoices}
          className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 transition-all duration-300"
        >
          🎤 Listar Voces
        </button>

        <button
          onClick={getState}
          className="w-full bg-gray-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-gray-700 transition-all duration-300"
        >
          📊 Estado del Sistema
        </button>
      </div>

      {/* Instrucciones */}
      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
        <p className="text-sm text-yellow-700">
          <strong>Instrucciones:</strong><br/>
          1. Toca "Probar TTS" para escuchar una frase de prueba<br/>
          2. Si no escuchas nada, verifica el volumen del dispositivo<br/>
          3. Si hay errores, revisa los permisos de audio
        </p>
      </div>
    </div>
  );
};

export default TTSDebugComponent;
