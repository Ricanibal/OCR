// Componente de cámara nativa específico para Android - Versión Ultra Simple
import React, { useState, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { useFontSize } from '../lib/fontSize';

export interface AndroidCameraProps {
  /** ID único para el componente */
  id?: string;
  /** Clase CSS adicional */
  className?: string;
  /** Callback cuando se procesa una imagen */
  onImageProcessed?: (blob: Blob) => void;
  /** Callback de error */
  onError?: (error: string) => void;
  /** Deshabilitar componente */
  disabled?: boolean;
  /** Texto del botón */
  buttonText?: string;
}

export const AndroidCamera: React.FC<AndroidCameraProps> = ({
  className = '',
  onImageProcessed,
  onError,
  disabled = false,
  buttonText = 'Abrir Cámara'
}) => {
  const { currentSize } = useFontSize();
  const [isLoading, setIsLoading] = useState(false);
  const [lastError, setLastError] = useState<string>('');
  
  // Estilos de fuente accesibles
  const fontStyles = {
    heading: { fontSize: `${Math.min(currentSize.multiplier * 1.5, 32)}px` },
    subheading: { fontSize: `${Math.min(currentSize.multiplier * 1.25, 24)}px` },
    body: { fontSize: `${currentSize.multiplier}px` },
    button: { fontSize: `${Math.min(currentSize.multiplier * 1.1, 20)}px` },
    small: { fontSize: `${Math.max(currentSize.multiplier * 0.8, 12)}px` },
    label: { fontSize: `${currentSize.multiplier}px` },
  };

  /**
   * Abre la cámara nativa de Android y captura una foto
   */
  const openNativeCamera = useCallback(async () => {
    if (disabled) return;

    try {
      setIsLoading(true);
      setLastError('');
      console.log('📷 AndroidCamera: Iniciando captura...');

      // Verificar si estamos en Android
      const platform = Capacitor.getPlatform();
      const isNative = Capacitor.isNativePlatform();
      
      console.log(`📷 Plataforma: ${platform}, Nativo: ${isNative}`);
      
      if (!isNative || platform !== 'android') {
        throw new Error(`Solo disponible en Android. Actual: ${platform}`);
      }

      console.log('📷 Cargando módulo de cámara...');
      
      // Importar dinámicamente para evitar errores de build
      const cameraModule = await import('@capacitor/camera');
      const { Camera, CameraResultType, CameraSource } = cameraModule;
      
      console.log('📷 Módulo cargado, solicitando foto...');

      // Solicitar foto con configuración simple
      const result = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera
      });

      console.log('📷 Foto obtenida:', result);

      if (!result.dataUrl) {
        throw new Error('No se obtuvo la imagen de la cámara');
      }

      console.log('📷 Convirtiendo a blob...');

      // Convertir DataUrl a Blob
      const response = await fetch(result.dataUrl);
      const blob = await response.blob();

      console.log('📷 Blob creado:', blob.size, 'bytes');

      if (onImageProcessed) {
        onImageProcessed(blob);
        console.log('📷 Imagen procesada exitosamente');
      }

    } catch (error) {
      console.error('❌ AndroidCamera: Error:', error);
      
      let errorMessage = 'Error desconocido';
      if (error instanceof Error) {
        errorMessage = error.message;
        
        // Manejar errores específicos
        if (error.message.includes('User cancelled')) {
          errorMessage = 'Captura cancelada por el usuario';
        } else if (error.message.includes('No camera')) {
          errorMessage = 'No se encontró cámara en el dispositivo';
        } else if (error.message.includes('Permission denied')) {
          errorMessage = 'Permisos de cámara denegados. Ve a Configuración > Aplicaciones > OCR-TTS Accesible > Permisos y activa la cámara';
        } else if (error.message.includes('Cannot find module')) {
          errorMessage = 'Error: Módulo de cámara no encontrado. Reinstala la aplicación';
        }
      }
      
      setLastError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [disabled, onImageProcessed, onError]);

  /**
   * Abre la galería de imágenes
   */
  const openImageGallery = useCallback(async () => {
    if (disabled) return;

    try {
      setIsLoading(true);
      setLastError('');
      console.log('📷 AndroidCamera: Abriendo galería...');

      // Verificar si estamos en Android
      const platform = Capacitor.getPlatform();
      const isNative = Capacitor.isNativePlatform();
      
      if (!isNative || platform !== 'android') {
        throw new Error(`Solo disponible en Android. Actual: ${platform}`);
      }

      console.log('📷 Cargando módulo de cámara...');
      
      // Importar dinámicamente para evitar errores de build
      const cameraModule = await import('@capacitor/camera');
      const { Camera, CameraResultType, CameraSource } = cameraModule;
      
      console.log('📷 Módulo cargado, abriendo galería...');

      // Solicitar imagen de galería
      const result = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos
      });

      console.log('📷 Imagen obtenida:', result);

      if (!result.dataUrl) {
        throw new Error('No se obtuvo la imagen de la galería');
      }

      console.log('📷 Convirtiendo a blob...');

      // Convertir DataUrl a Blob
      const response = await fetch(result.dataUrl);
      const blob = await response.blob();

      console.log('📷 Blob creado:', blob.size, 'bytes');

      if (onImageProcessed) {
        onImageProcessed(blob);
        console.log('📷 Imagen procesada exitosamente');
      }

    } catch (error) {
      console.error('❌ AndroidCamera: Error galería:', error);
      
      let errorMessage = 'Error desconocido';
      if (error instanceof Error) {
        errorMessage = error.message;
        
        if (error.message.includes('User cancelled')) {
          errorMessage = 'Selección cancelada por el usuario';
        } else if (error.message.includes('Cannot find module')) {
          errorMessage = 'Error: Módulo de cámara no encontrado. Reinstala la aplicación';
        }
      }
      
      setLastError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [disabled, onImageProcessed, onError]);

  // Información de debug
  const platformInfo = Capacitor.getPlatform();
  const isNative = Capacitor.isNativePlatform();

  return (
    <div className={`android-camera ${className}`} role="region" aria-label="Cámara Android">
      {/* Información de debug */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="text-blue-700">
          <p 
            className="font-medium"
            style={fontStyles.small}
          >
            🔍 Información de Debug:
          </p>
          <p 
            className="mt-1"
            style={fontStyles.small}
          >
            Plataforma: {platformInfo} | Nativo: {isNative ? 'Sí' : 'No'}
          </p>
          {lastError && (
            <p 
              className="mt-1 font-mono bg-red-100 p-1 rounded text-red-700"
              style={fontStyles.small}
            >
              Error: {lastError}
            </p>
          )}
        </div>
      </div>

      {/* Botones principales */}
      <div className="flex flex-col gap-3">
        <button
          onClick={openNativeCamera}
          disabled={disabled || isLoading}
          className="w-full flex items-center justify-center gap-3 bg-blue-600 text-white font-bold py-4 px-6 rounded-lg hover:bg-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          style={fontStyles.button}
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Procesando...</span>
            </>
          ) : (
            <>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{buttonText}</span>
            </>
          )}
        </button>

        <button
          onClick={openImageGallery}
          disabled={disabled || isLoading}
          className="w-full flex items-center justify-center gap-3 bg-gray-600 text-white font-bold py-4 px-6 rounded-lg hover:bg-gray-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          style={fontStyles.button}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>Seleccionar de Galería</span>
        </button>
      </div>

      {/* Instrucciones */}
      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="text-yellow-700">
          <p 
            className="font-medium"
            style={fontStyles.small}
          >
            ⚠️ Si la cámara no funciona:
          </p>
          <ul 
            className="mt-1 space-y-1"
            style={fontStyles.small}
          >
            <li>• Ve a Configuración → Aplicaciones → OCR-TTS Accesible</li>
            <li>• Toca "Permisos" y activa "Cámara"</li>
            <li>• Reinicia la aplicación</li>
            <li>• Si persiste, reinstala la aplicación</li>
          </ul>
        </div>
      </div>

      {/* Consejos para OCR */}
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="text-blue-700">
          <p 
            className="font-medium"
            style={fontStyles.small}
          >
            💡 Consejos para mejor OCR:
          </p>
          <ul 
            className="mt-1 space-y-1"
            style={fontStyles.small}
          >
            <li>• Asegúrate de que el texto esté bien iluminado</li>
            <li>• Mantén la cámara estable al tomar la foto</li>
            <li>• El texto debe estar enfocado y legible</li>
            <li>• Evita sombras sobre el texto</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AndroidCamera;