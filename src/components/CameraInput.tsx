import React, { useRef, useState, useCallback } from 'react';
import { capturePhoto, isCameraAvailable, getCameraInfo } from '../lib/capacitorCamera';
import { requestCameraPermission, showPermissionDialog, openAppSettings } from '../lib/permissions';
import AndroidCamera from './AndroidCameraSimple';
import { Capacitor } from '@capacitor/core';
import { useFontSize } from '../lib/fontSize';

// Tipos TypeScript estrictos
interface CameraInputRef {
  capturePhoto: () => void;
}

interface CameraInputProps {
  /** ID único para el input */
  id?: string;
  /** Clase CSS adicional */
  className?: string;
  /** Texto del botón de carga */
  uploadButtonText?: string;
  /** Texto del botón de cámara */
  cameraButtonText?: string;
  /** Habilitar acceso a cámara */
  enableCamera?: boolean;
  /** Callback cuando se procesa una imagen */
  onImageProcessed?: (blob: Blob) => void;
  /** Callback de error */
  onError?: (error: string) => void;
  /** Deshabilitar componente */
  disabled?: boolean;
  /** Tipos de archivo aceptados */
  accept?: string;
  /** Tamaño máximo de archivo en MB */
  maxFileSize?: number;
}

interface ImagePreviewState {
  blob: Blob | null;
  url: string | null;
  rotation: number;
  cropRect: { x: number; y: number; width: number; height: number } | null;
}

export const CameraInput = React.forwardRef<CameraInputRef, CameraInputProps>(({
  id = 'camera-input',
  className = '',
  uploadButtonText = 'Cargar imagen',
  cameraButtonText = 'Tomar foto',
  enableCamera = true,
  onImageProcessed,
  onError,
  disabled = false,
  accept = 'image/*',
  maxFileSize = 10,
}, ref) => {
  const { currentSize } = useFontSize();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  // Estilos de fuente accesibles
  const fontStyles = {
    heading: { fontSize: `${Math.min(currentSize.multiplier * 1.5, 32)}px` },
    subheading: { fontSize: `${Math.min(currentSize.multiplier * 1.25, 24)}px` },
    body: { fontSize: `${currentSize.multiplier}px` },
    button: { fontSize: `${Math.min(currentSize.multiplier * 1.1, 20)}px` },
    small: { fontSize: `${Math.max(currentSize.multiplier * 0.8, 12)}px` },
    label: { fontSize: `${currentSize.multiplier}px` },
  };
  
  const [preview, setPreview] = useState<ImagePreviewState>({
    blob: null,
    url: null,
    rotation: 0,
    cropRect: null,
  });
  const [cameraActive, setCameraActive] = useState(false);

  // Limpiar recursos
  const cleanup = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (preview.url) {
      URL.revokeObjectURL(preview.url);
    }
  }, [preview.url]);


  // Manejar selección de archivo
  const handleFileSelect = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    console.log('CameraInput: Archivo seleccionado:', file.name, file.size, 'bytes');

    // Validar tamaño
    if (file.size > maxFileSize * 1024 * 1024) {
      console.error('CameraInput: Archivo demasiado grande:', file.size);
      onError?.(`El archivo es demasiado grande. Máximo ${maxFileSize}MB`);
      return;
    }

    try {
      console.log('CameraInput: Creando blob y URL...');
      const blob = new Blob([file], { type: file.type });
      const url = URL.createObjectURL(blob);
      
      console.log('CameraInput: Configurando preview...');
      setPreview({
        blob,
        url,
        rotation: 0,
        cropRect: null,
      });
      
      console.log('CameraInput: Preview configurado correctamente');
      
    } catch (error) {
      console.error('CameraInput: Error cargando archivo:', error);
      onError?.('Error cargando archivo');
    }
  }, [maxFileSize, onError]);

  // Activar cámara
  const startCamera = useCallback(async () => {
    try {
      console.log('CameraInput: Solicitando acceso a la cámara...');
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      
      console.log('CameraInput: Acceso a cámara concedido');
      streamRef.current = stream;
      setCameraActive(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        console.log('CameraInput: Stream asignado al video');
      }
      
    } catch (error) {
      console.error('CameraInput: Error accediendo a la cámara:', error);
      let errorMessage = 'No se pudo acceder a la cámara';
      
      if (error instanceof Error) {
        if (error.name === 'NotAllowedError') {
          errorMessage = 'Permisos de cámara denegados. Por favor, permite el acceso a la cámara.';
        } else if (error.name === 'NotFoundError') {
          errorMessage = 'No se encontró ninguna cámara en el dispositivo.';
        } else if (error.name === 'NotSupportedError') {
          errorMessage = 'La cámara no es compatible con este navegador.';
        }
      }
      
      onError?.(errorMessage);
    }
  }, [onError]);

  // Detener cámara
  const stopCamera = useCallback(() => {
    cleanup();
    setCameraActive(false);
  }, [cleanup]);

  // Iniciar cámara automáticamente cuando se monta el componente (solo para WebRTC)
  React.useEffect(() => {
    const cameraInfo = getCameraInfo();
    
    // Solo iniciar cámara automáticamente si estamos en web (WebRTC)
    if (enableCamera && !cameraActive && !cameraInfo.isNative) {
      console.log('CameraInput: Iniciando cámara automáticamente (WebRTC)...');
      startCamera();
    }
    
    // Cleanup al desmontar
    return () => {
      cleanup();
    };
  }, [enableCamera, cameraActive, startCamera, cleanup]);

  // Capturar foto usando Capacitor o WebRTC con verificación de permisos
  const capturePhotoFromCamera = useCallback(async () => {
    console.log('🔴 CameraInput: capturePhoto llamada');
    
    try {
      // Primero verificar y solicitar permisos
      console.log('📷 CameraInput: Verificando permisos...');
      const permissionResult = await requestCameraPermission();
      
      if (!permissionResult.granted) {
        console.warn('⚠️ CameraInput: Permisos de cámara no concedidos');
        
        // Mostrar diálogo explicativo
        const userWantsToGrant = await showPermissionDialog(
          `${permissionResult.message || 'Se necesitan permisos de cámara para tomar fotos.'}\n\n¿Quieres abrir la configuración para conceder permisos?`
        );
        
        if (userWantsToGrant) {
          openAppSettings();
        }
        
        onError?.('Permisos de cámara requeridos');
        return;
      }

      console.log('✅ CameraInput: Permisos de cámara concedidos');

      // Verificar si la cámara está disponible
      const available = await isCameraAvailable();
      if (!available) {
        onError?.('La cámara no está disponible en este dispositivo');
        return;
      }

      const cameraInfo = getCameraInfo();
      console.log('📷 CameraInput: Usando método:', cameraInfo.method);

      // Capturar foto usando el método apropiado
      const result = await capturePhoto({
        quality: 90,
        allowEditing: false
      });

      console.log('✅ CameraInput: Foto capturada exitosamente:', result.blob.size, 'bytes');
      console.log('✅ CameraInput: Método usado:', result.source);

      if (onImageProcessed) {
        onImageProcessed(result.blob);
      }

      // Si estamos usando WebRTC, detener la cámara
      if (result.source === 'webrtc') {
        stopCamera();
      }

    } catch (error) {
      console.error('❌ CameraInput: Error capturando foto:', error);
      onError?.(`Error capturando foto: ${error}`);
    }
  }, [onImageProcessed, onError, stopCamera]);

  // Exponer función de captura al componente padre
  React.useImperativeHandle(ref, () => ({
    capturePhoto: capturePhotoFromCamera,
  }), [capturePhotoFromCamera]);

  // Cleanup al desmontar
  React.useEffect(() => {
    return cleanup;
  }, [cleanup]);

  // Si estamos en una app nativa (Android o iOS), usar el componente nativo
  if (Capacitor.isNativePlatform()) {
    return (
      <div className={`camera-input ${className}`} role="region" aria-label="Entrada de imagen">
        <AndroidCamera
          id={`${id}-android`}
          onImageProcessed={onImageProcessed}
          onError={onError}
          disabled={disabled}
          buttonText={cameraButtonText}
        />
      </div>
    );
  }

  return (
    <div className={`camera-input ${className}`} role="region" aria-label="Entrada de imagen">
      {/* Input de archivo oculto */}
      <input
        ref={fileInputRef}
        id={id}
        type="file"
        accept={accept}
        onChange={handleFileSelect}
        disabled={disabled}
        className="sr-only"
        aria-label="Seleccionar archivo de imagen"
      />

      {/* Botones principales */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className="btn btn-primary"
          style={fontStyles.button}
          aria-describedby={`${id}-file-help`}
        >
          {uploadButtonText}
        </button>
        
        {enableCamera && (
          <button
            onClick={cameraActive ? stopCamera : startCamera}
            disabled={disabled}
            className={`btn ${cameraActive ? 'btn-secondary' : 'btn-outline'}`}
            style={fontStyles.button}
            aria-describedby={`${id}-camera-help`}
          >
            {cameraActive ? 'Detener cámara' : cameraButtonText}
          </button>
        )}
      </div>

      {/* Texto de ayuda */}
      <div 
        id={`${id}-file-help`} 
        className="text-gray-600 mb-2"
        style={fontStyles.small}
      >
        Selecciona una imagen desde tu dispositivo. Formatos soportados: JPG, PNG, WebP.
        Tamaño máximo: {maxFileSize}MB.
      </div>
      
      {enableCamera && (
        <div 
          id={`${id}-camera-help`} 
          className="text-gray-600 mb-4"
          style={fontStyles.small}
        >
          Usa la cámara para tomar una foto directamente.
        </div>
      )}

      {/* Vista previa de cámara (solo para WebRTC) */}
      {cameraActive && !getCameraInfo().isNative && (
        <div className="camera-preview mb-4">
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full max-w-md mx-auto border rounded"
              aria-label="Vista previa de cámara"
            />
            <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
              📹 Cámara activa (Web)
            </div>
          </div>
          
          {/* Canvas oculto para captura */}
          <canvas
            ref={canvasRef}
            style={{ display: 'none' }}
            aria-hidden="true"
          />
          
          <div 
            className="text-center mt-2 text-gray-600"
            style={fontStyles.small}
          >
            <p>📱 Apunta la cámara al documento que quieres procesar</p>
            <p>💡 Asegúrate de que el texto sea legible y esté bien iluminado</p>
          </div>
        </div>
      )}

      {/* Información del método de cámara */}
      {enableCamera && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="text-blue-700">
            <p 
              className="font-medium"
              style={fontStyles.small}
            >
              {getCameraInfo().isNative ? '📱 Cámara nativa' : '🌐 Cámara web'}
            </p>
            <p 
              className="mt-1"
              style={fontStyles.small}
            >
              {getCameraInfo().isNative 
                ? 'Usando la cámara nativa del dispositivo para mejor calidad'
                : 'Usando la cámara web del navegador'
              }
            </p>
          </div>
        </div>
      )}

      {/* Vista previa de imagen */}
      {preview.url && (
        <div className="image-preview mb-4" role="img" aria-label="Vista previa de imagen">
          <img
            src={preview.url}
            alt="Vista previa de imagen seleccionada"
            className="w-full max-w-md mx-auto border rounded"
            style={{ transform: `rotate(${preview.rotation}deg)` }}
          />
          
        </div>
      )}


    </div>
  );
});

CameraInput.displayName = 'CameraInput';

export default CameraInput;
