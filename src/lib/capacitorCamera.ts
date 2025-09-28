// Wrapper para Capacitor Camera API con fallback a WebRTC

// Importaciones condicionales para Capacitor
let Camera: any, CameraResultType: any, CameraSource: any;

try {
  // Solo importar si estamos en un entorno Capacitor
  if (typeof window !== 'undefined' && (window as any).Capacitor?.isNativePlatform()) {
    const capacitorCamera = require('@capacitor/camera');
    Camera = capacitorCamera.Camera;
    CameraResultType = capacitorCamera.CameraResultType;
    CameraSource = capacitorCamera.CameraSource;
  }
} catch (error) {
  console.log('Capacitor Camera not available, using WebRTC fallback');
}

export interface CameraResult {
  blob: Blob;
  dataUrl: string;
  source: 'capacitor' | 'webrtc';
}

export interface CameraOptions {
  quality?: number;
  allowEditing?: boolean;
  source?: any; // CameraSource cuando esté disponible
}

/**
 * Detecta si estamos en un entorno Capacitor (app nativa)
 */
export const isCapacitor = (): boolean => {
  return !!(window as any).Capacitor?.isNativePlatform();
};

/**
 * Captura una foto usando Capacitor Camera API (nativo)
 */
export const capturePhotoNative = async (options: CameraOptions = {}): Promise<CameraResult> => {
  try {
    console.log('📷 CapacitorCamera: Iniciando captura nativa...');
    
    if (!Camera) {
      throw new Error('Capacitor Camera not available');
    }
    
    const image = await Camera.getPhoto({
      quality: options.quality ?? 90,
      allowEditing: options.allowEditing ?? false,
      resultType: CameraResultType.DataUrl,
      source: options.source ?? CameraSource.Camera
    });

    if (!image.dataUrl) {
      throw new Error('No se pudo obtener la imagen de la cámara');
    }

    // Convertir DataUrl a Blob
    const response = await fetch(image.dataUrl);
    const blob = await response.blob();

    console.log('✅ CapacitorCamera: Foto capturada exitosamente:', blob.size, 'bytes');

    return {
      blob,
      dataUrl: image.dataUrl,
      source: 'capacitor'
    };

  } catch (error) {
    console.error('❌ CapacitorCamera: Error capturando foto nativa:', error);
    throw new Error(`Error capturando foto: ${error}`);
  }
};

/**
 * Captura una foto usando WebRTC (web)
 */
export const capturePhotoWeb = async (): Promise<CameraResult> => {
  return new Promise((resolve, reject) => {
    try {
      console.log('📷 CapacitorCamera: Iniciando captura web...');
      
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('No se pudo obtener el contexto del canvas');
      }

      navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      })
      .then(stream => {
        video.srcObject = stream;
        video.play();

        video.onloadedmetadata = () => {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0);

          // Convertir canvas a blob
          canvas.toBlob((blob) => {
            if (blob) {
              const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
              
              // Detener el stream
              stream.getTracks().forEach(track => track.stop());
              
              console.log('✅ CapacitorCamera: Foto capturada web exitosamente:', blob.size, 'bytes');
              
              resolve({
                blob,
                dataUrl,
                source: 'webrtc'
              });
            } else {
              reject(new Error('Error creando blob de la imagen'));
            }
          }, 'image/jpeg', 0.9);
        };

        video.onerror = (error) => {
          stream.getTracks().forEach(track => track.stop());
          reject(new Error('Error en el video: ' + error));
        };
      })
      .catch(error => {
        console.error('❌ CapacitorCamera: Error accediendo a la cámara web:', error);
        reject(new Error(`Error accediendo a la cámara: ${error}`));
      });

    } catch (error) {
      console.error('❌ CapacitorCamera: Error en captura web:', error);
      reject(error);
    }
  });
};

/**
 * Función principal que decide qué método usar
 */
export const capturePhoto = async (options: CameraOptions = {}): Promise<CameraResult> => {
  if (isCapacitor()) {
    console.log('📱 CapacitorCamera: Usando cámara nativa (Capacitor)');
    return capturePhotoNative(options);
  } else {
    console.log('🌐 CapacitorCamera: Usando cámara web (WebRTC)');
    return capturePhotoWeb();
  }
};

/**
 * Verifica si la cámara está disponible
 */
export const isCameraAvailable = async (): Promise<boolean> => {
  try {
    if (isCapacitor()) {
      // En Capacitor, asumimos que la cámara está disponible
      return true;
    } else {
      // En web, verificamos si getUserMedia está disponible
      return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    }
  } catch (error) {
    console.error('❌ CapacitorCamera: Error verificando disponibilidad:', error);
    return false;
  }
};

/**
 * Obtiene información sobre el método de cámara disponible
 */
export const getCameraInfo = () => {
  return {
    isNative: isCapacitor(),
    platform: isCapacitor() ? 'native' : 'web',
    method: isCapacitor() ? 'Capacitor Camera API' : 'WebRTC getUserMedia'
  };
};
