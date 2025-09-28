import React, { useEffect, useState } from 'react';
import { useOCRStore } from '@/store/useAppStore';
import { useFontSize } from '@/lib/fontSize';

// Tipos TypeScript estrictos
interface OcrProgressProps {
  /** ID único para el componente */
  id?: string;
  /** Clase CSS adicional */
  className?: string;
  /** Texto del botón cancelar */
  cancelButtonText?: string;
  /** Mostrar botón cancelar */
  showCancelButton?: boolean;
  /** Callback cuando se cancela */
  onCancel?: () => void;
  /** Deshabilitar componente */
  disabled?: boolean;
  /** Texto personalizado para estado */
  statusText?: string;
}

export const OcrProgress: React.FC<OcrProgressProps> = ({
  id = 'ocr-progress',
  className = '',
  cancelButtonText = 'Cancelar OCR',
  showCancelButton = true,
  onCancel,
  disabled = false,
  statusText,
}) => {
  const { ocr, cancelOCR } = useOCRStore();
  const { currentSize } = useFontSize();
  const [debugInfo, setDebugInfo] = useState<string[]>([]);
  
  // Estilos de fuente accesibles
  const fontStyles = {
    heading: { fontSize: `${Math.min(currentSize.multiplier * 1.5, 32)}px` },
    subheading: { fontSize: `${Math.min(currentSize.multiplier * 1.25, 24)}px` },
    body: { fontSize: `${currentSize.multiplier}px` },
    button: { fontSize: `${Math.min(currentSize.multiplier * 1.1, 20)}px` },
    small: { fontSize: `${Math.max(currentSize.multiplier * 0.8, 12)}px` },
    label: { fontSize: `${currentSize.multiplier}px` },
  };

  // Agregar información de debug
  useEffect(() => {
    const timestamp = new Date().toLocaleTimeString();
    setDebugInfo(prev => [...prev, `${timestamp}: ${ocr.status} - ${ocr.progress}%`]);
  }, [ocr.status, ocr.progress]);

  // Manejar cancelación
  const handleCancel = React.useCallback(() => {
    cancelOCR();
    onCancel?.();
  }, [cancelOCR, onCancel]);

  // Determinar texto de estado
  const getStatusText = React.useCallback(() => {
    if (statusText) return statusText;
    
    switch (ocr.status) {
      case 'idle':
        return 'OCR inactivo';
      case 'running':
        return `Procesando imagen... ${ocr.progress}%`;
      case 'done':
        return `OCR completado. Confianza: ${ocr.confidence || 0}%`;
      case 'error':
        return `Error en OCR: ${ocr.error || 'Error desconocido'}`;
      default:
        return 'Estado desconocido';
    }
  }, [ocr.status, ocr.progress, ocr.confidence, ocr.error, statusText]);

  // Determinar si mostrar el componente
  const shouldShow = ocr.status !== 'idle' || ocr.progress > 0;

  if (!shouldShow) {
    return null;
  }

  return (
    <div 
      id={id}
      className={`ocr-progress ${className}`}
      role="region"
      aria-label="Progreso de reconocimiento óptico de caracteres"
    >
      {/* Barra de progreso */}
      <div className="progress-container mb-2">
        <div 
          className="progress-bar w-full bg-gray-200 rounded-full h-2.5"
          role="progressbar"
          aria-valuenow={ocr.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progreso: ${ocr.progress}%`}
        >
          <div 
            className={`progress-fill h-2.5 rounded-full transition-all duration-300 ${
              ocr.status === 'error' 
                ? 'bg-red-500' 
                : ocr.status === 'done' 
                ? 'bg-green-500' 
                : 'bg-blue-500'
            }`}
            style={{ width: `${ocr.progress}%` }}
          />
        </div>
        
        {/* Porcentaje visible */}
        <div className="text-sm text-gray-600 mt-1 text-center">
          {ocr.progress}%
        </div>
      </div>

      {/* Estado con aria-live */}
      <div 
        className="status-text text-center mb-2"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        <p className={`text-sm ${
          ocr.status === 'error' 
            ? 'text-red-600' 
            : ocr.status === 'done' 
            ? 'text-green-600' 
            : 'text-blue-600'
        }`}>
          {getStatusText()}
        </p>
      </div>

      {/* Información adicional para estado completado */}
      {ocr.status === 'done' && ocr.confidence && (
        <div className="confidence-info text-center mb-2">
          <p className="text-sm text-gray-600">
            Confianza: {ocr.confidence}%
            {ocr.confidence >= 90 && ' 🎯 Excelente'}
            {ocr.confidence >= 70 && ocr.confidence < 90 && ' ✅ Buena'}
            {ocr.confidence >= 50 && ocr.confidence < 70 && ' ⚠️ Regular'}
            {ocr.confidence < 50 && ' ❌ Baja'}
          </p>
        </div>
      )}

      {/* Información adicional para estado de error */}
      {ocr.status === 'error' && ocr.error && (
        <div className="error-details text-center mb-2">
          <details className="text-sm">
            <summary className="cursor-pointer text-red-600 hover:text-red-800">
              Ver detalles del error
            </summary>
            <p className="mt-2 text-gray-600 text-left bg-red-50 p-2 rounded">
              {ocr.error}
            </p>
          </details>
        </div>
      )}

      {/* Botón cancelar */}
      {showCancelButton && ocr.status === 'running' && (
        <div className="cancel-button-container text-center">
          <button
            onClick={handleCancel}
            disabled={disabled}
            className="btn btn-secondary btn-sm"
            style={fontStyles.button}
            aria-label={cancelButtonText}
          >
            ❌ {cancelButtonText}
          </button>
        </div>
      )}

      {/* Indicadores visuales adicionales */}
      <div className="status-indicators flex justify-center gap-2 mt-2">
        {ocr.status === 'running' && (
          <div className="flex items-center gap-1 text-blue-600">
            <div className="animate-spin w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full" />
            <span className="text-xs">Procesando...</span>
          </div>
        )}
        
        {ocr.status === 'done' && (
          <div className="flex items-center gap-1 text-green-600">
            <span className="text-xs">✅ Completado</span>
          </div>
        )}
        
        {ocr.status === 'error' && (
          <div className="flex items-center gap-1 text-red-600">
            <span className="text-xs">❌ Error</span>
          </div>
        )}
      </div>

      {/* Información de debug */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-md">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Debug Info:</h4>
          <div className="text-xs text-gray-600 space-y-1">
            {debugInfo.slice(-5).map((info, index) => (
              <div key={index}>{info}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OcrProgress;
