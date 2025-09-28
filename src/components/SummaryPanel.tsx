import React, { useState, useCallback } from 'react';
import { useDocStore } from '@/store/useAppStore';
import { useFontSize } from '@/lib/fontSize';

// Tipos TypeScript estrictos
interface SummaryPanelProps {
  /** ID único para el componente */
  id?: string;
  /** Clase CSS adicional */
  className?: string;
  /** Texto del botón generar */
  generateButtonText?: string;
  /** Texto del botón regenerar */
  regenerateButtonText?: string;
  /** Label para el slider de oraciones */
  sentencesLabel?: string;
  /** Número mínimo de oraciones */
  minSentences?: number;
  /** Número máximo de oraciones */
  maxSentences?: number;
  /** Número por defecto de oraciones */
  defaultSentences?: number;
  /** Deshabilitar componente */
  disabled?: boolean;
  /** Mostrar estadísticas del resumen */
  showStats?: boolean;
  /** Callback cuando se genera resumen */
  onSummaryGenerated?: (summary: string, sentenceCount: number) => void;
  /** Callback cuando cambia el número de oraciones */
  onSentenceCountChange?: (count: number) => void;
  /** Texto personalizado cuando no hay resumen */
  noSummaryText?: string;
  /** Mostrar botón de copiar */
  showCopyButton?: boolean;
}

export const SummaryPanel: React.FC<SummaryPanelProps> = ({
  id = 'summary-panel',
  className = '',
  generateButtonText = 'Generar resumen',
  regenerateButtonText = 'Regenerar resumen',
  sentencesLabel = 'Número de oraciones',
  minSentences = 1,
  maxSentences = 10,
  defaultSentences = 3,
  disabled = false,
  showStats = true,
  onSummaryGenerated,
  onSentenceCountChange,
  noSummaryText = 'No hay resumen disponible',
  showCopyButton = true,
}) => {
  const { doc, generateSummary } = useDocStore();
  const { currentSize } = useFontSize();
  const [sentenceCount, setSentenceCount] = useState(defaultSentences);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Estilos de fuente accesibles
  const fontStyles = {
    heading: { fontSize: `${Math.min(currentSize.multiplier * 1.5, 32)}px` },
    subheading: { fontSize: `${Math.min(currentSize.multiplier * 1.25, 24)}px` },
    body: { fontSize: `${currentSize.multiplier}px` },
    button: { fontSize: `${Math.min(currentSize.multiplier * 1.1, 20)}px` },
    small: { fontSize: `${Math.max(currentSize.multiplier * 0.8, 12)}px` },
    label: { fontSize: `${currentSize.multiplier}px` },
  };

  // Manejar cambio en el slider
  const handleSentenceCountChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const count = parseInt(event.target.value);
    setSentenceCount(count);
    onSentenceCountChange?.(count);
  }, [onSentenceCountChange]);

  // Manejar generación de resumen
  const handleGenerateSummary = useCallback(async () => {
    if (!doc.cleanText.trim()) {
      return;
    }

    try {
      setIsGenerating(true);
      generateSummary(sentenceCount);
      
      // Callback después de un breve delay para permitir que se actualice el estado
      setTimeout(() => {
        onSummaryGenerated?.(doc.summary, sentenceCount);
        setIsGenerating(false);
      }, 100);
      
    } catch (error) {
      console.error('Error generando resumen:', error);
      setIsGenerating(false);
    }
  }, [doc.cleanText, doc.summary, sentenceCount, generateSummary, onSummaryGenerated]);

  // Manejar copia del resumen
  const handleCopySummary = useCallback(async () => {
    if (!doc.summary) return;

    try {
      await navigator.clipboard.writeText(doc.summary);
      // Aquí podrías mostrar una notificación de éxito
    } catch (error) {
      console.error('Error copiando resumen:', error);
    }
  }, [doc.summary]);

  // Determinar si hay texto para resumir
  const hasTextToSummarize = doc.cleanText.trim().length > 0;
  
  // Determinar si ya hay un resumen
  const hasSummary = doc.summary.trim().length > 0;

  // Calcular estadísticas del resumen
  const getSummaryStats = useCallback(() => {
    if (!doc.summary) return null;

    const sentences = doc.summary.split('.').filter(s => s.trim());
    const words = doc.summary.split(/\s+/).filter(w => w.trim());
    const characters = doc.summary.length;
    const originalWords = doc.cleanText.split(/\s+/).filter(w => w.trim());
    const compressionRatio = originalWords.length > 0 
      ? Math.round((1 - words.length / originalWords.length) * 100)
      : 0;

    return {
      sentences: sentences.length,
      words: words.length,
      characters,
      compressionRatio,
    };
  }, [doc.summary, doc.cleanText]);

  const stats = getSummaryStats();

  return (
    <div 
      id={id}
      className={`summary-panel ${className}`}
      role="region"
      aria-label="Panel de generación de resumen"
    >
      {/* Controles de generación */}
      <div className="generation-controls mb-4">
        <div className="flex items-center gap-4 mb-3">
          <label 
            htmlFor={`${id}-sentences`}
            className="font-medium text-gray-700"
            style={fontStyles.label}
          >
            {sentencesLabel}:
          </label>
          
          <div className="flex items-center gap-2">
            <span 
              className="text-gray-600"
              style={fontStyles.small}
            >
              {minSentences}
            </span>
            <input
              id={`${id}-sentences`}
              type="range"
              min={minSentences}
              max={maxSentences}
              value={sentenceCount}
              onChange={handleSentenceCountChange}
              disabled={disabled || isGenerating}
              className="w-32"
              aria-describedby={`${id}-sentences-help`}
            />
            <span 
              className="text-gray-600"
              style={fontStyles.small}
            >
              {maxSentences}
            </span>
            <span 
              className="font-medium text-blue-600 min-w-[2rem] text-center"
              style={fontStyles.body}
            >
              {sentenceCount}
            </span>
          </div>
        </div>
        
        <div 
          id={`${id}-sentences-help`} 
          className="text-gray-500 mb-3"
          style={fontStyles.small}
        >
          Selecciona el número de oraciones para el resumen ({minSentences}-{maxSentences})
        </div>

        <button
          onClick={handleGenerateSummary}
          disabled={disabled || isGenerating || !hasTextToSummarize}
          className={`btn ${
            hasSummary ? 'btn-secondary' : 'btn-primary'
          } ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
          style={fontStyles.button}
          aria-label={hasSummary ? regenerateButtonText : generateButtonText}
        >
          {isGenerating ? (
            <>
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
              Generando...
            </>
          ) : hasSummary ? (
            `🔄 ${regenerateButtonText}`
          ) : (
            `📝 ${generateButtonText}`
          )}
        </button>
      </div>

      {/* Estado del texto */}
      {!hasTextToSummarize && (
        <div 
          className="no-text-warning p-3 bg-yellow-50 border border-yellow-200 rounded text-yellow-800"
          style={fontStyles.small}
        >
          ⚠️ No hay texto disponible para generar resumen. Procesa una imagen primero.
        </div>
      )}

      {/* Resumen generado */}
      {hasSummary ? (
        <div className="summary-content">
          <div className="summary-header flex justify-between items-center mb-3">
            <h3 
              className="font-semibold text-gray-800"
              style={fontStyles.subheading}
            >
              Resumen generado
            </h3>
            
            {showCopyButton && (
              <button
                onClick={handleCopySummary}
                className="btn btn-outline btn-sm"
                style={fontStyles.small}
                aria-label="Copiar resumen al portapapeles"
              >
                📋 Copiar
              </button>
            )}
          </div>

          <div className="summary-text bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <p 
              className="text-gray-800 leading-relaxed"
              style={fontStyles.body}
            >
              {doc.summary}
            </p>
          </div>

          {/* Estadísticas del resumen */}
          {showStats && stats && (
            <div className="summary-stats bg-gray-50 border border-gray-200 rounded-lg p-3">
              <h4 
                className="font-medium text-gray-700 mb-2"
                style={fontStyles.small}
              >
                Estadísticas del resumen:
              </h4>
              <div 
                className="grid grid-cols-2 gap-2"
                style={fontStyles.small}
              >
                <div className="stat-item">
                  <span className="text-gray-600">Oraciones:</span>
                  <span className="font-medium text-gray-800 ml-2">
                    {stats.sentences}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="text-gray-600">Palabras:</span>
                  <span className="font-medium text-gray-800 ml-2">
                    {stats.words}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="text-gray-600">Caracteres:</span>
                  <span className="font-medium text-gray-800 ml-2">
                    {stats.characters}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="text-gray-600">Compresión:</span>
                  <span className={`font-medium ml-2 ${
                    stats.compressionRatio >= 50 ? 'text-green-600' : 
                    stats.compressionRatio >= 30 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {stats.compressionRatio}%
                  </span>
                </div>
              </div>
              
              <div 
                className="mt-2 text-gray-500"
                style={fontStyles.small}
              >
                {stats.compressionRatio >= 50 && '🎯 Excelente compresión'}
                {stats.compressionRatio >= 30 && stats.compressionRatio < 50 && '✅ Buena compresión'}
                {stats.compressionRatio < 30 && '⚠️ Compresión baja'}
              </div>
            </div>
          )}
        </div>
      ) : hasTextToSummarize ? (
        <div 
          className="no-summary-state text-center py-8 text-gray-500"
          style={fontStyles.body}
        >
          <p>{noSummaryText}</p>
          <p 
            className="mt-2"
            style={fontStyles.small}
          >
            Haz clic en "Generar resumen" para crear un resumen de {sentenceCount} oraciones
          </p>
        </div>
      ) : null}

      {/* Información adicional */}
      <div 
        className="additional-info mt-4 text-gray-500"
        style={fontStyles.small}
      >
        <p>
          💡 El resumen se genera usando técnicas de extracción automática.
          Ajusta el número de oraciones según tus necesidades.
        </p>
      </div>
    </div>
  );
};

export default SummaryPanel;
