import React, { useState, useCallback } from 'react';
import { useDocStore, useTTSStore, useOCRStore } from '@/store/useAppStore';
import { useFontSize } from '@/lib/fontSize';

// Tipos TypeScript estrictos
interface TextViewerProps {
  /** ID único para el componente */
  id?: string;
  /** Clase CSS adicional */
  className?: string;
  /** Texto del tab "Texto" */
  textTabLabel?: string;
  /** Texto del tab "Resumen" */
  summaryTabLabel?: string;
  /** Mostrar tabs */
  showTabs?: boolean;
  /** Tab activo por defecto */
  defaultActiveTab?: 'text' | 'summary';
  /** Callback cuando cambia el tab */
  onTabChange?: (tab: 'text' | 'summary' | 'original') => void;
  /** Callback cuando se hace clic en un párrafo */
  onParagraphClick?: (index: number) => void;
  /** Deshabilitar componente */
  disabled?: boolean;
  /** Mostrar números de párrafo */
  showParagraphNumbers?: boolean;
  /** Altura máxima del contenedor */
  maxHeight?: string;
  /** Habilitar scroll automático al párrafo actual */
  autoScrollToCurrent?: boolean;
}

type TabType = 'text' | 'summary' | 'original';

export const TextViewer: React.FC<TextViewerProps> = ({
  id = 'text-viewer',
  className = '',
  textTabLabel = 'Texto Corregido',
  summaryTabLabel = 'Resumen',
  showTabs = true,
  defaultActiveTab = 'text',
  onTabChange,
  onParagraphClick,
  disabled = false,
  showParagraphNumbers = true,
  maxHeight = '400px',
  autoScrollToCurrent = true,
}) => {
  const { doc, setCurrentParagraph } = useDocStore();
  const { tts, playText, playParagraphs, pauseTTS, resumeTTS, stopTTS } = useTTSStore();
  const { ocr } = useOCRStore();
  const { currentSize } = useFontSize();
  const [activeTab, setActiveTab] = useState<TabType>(defaultActiveTab);
  
  // Estilos de fuente accesibles
  const fontStyles = {
    heading: { fontSize: `${Math.min(currentSize.multiplier * 1.5, 32)}px` },
    subheading: { fontSize: `${Math.min(currentSize.multiplier * 1.25, 24)}px` },
    body: { fontSize: `${currentSize.multiplier}px` },
    button: { fontSize: `${Math.min(currentSize.multiplier * 1.1, 20)}px` },
    small: { fontSize: `${Math.max(currentSize.multiplier * 0.8, 12)}px` },
    label: { fontSize: `${currentSize.multiplier}px` },
  };

  // Referencias para scroll automático
  const paragraphRefs = React.useRef<(HTMLDivElement | null)[]>([]);

  // Manejar cambio de tab
  const handleTabChange = useCallback((tab: TabType) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  }, [onTabChange]);

  // Manejar clic en párrafo
  const handleParagraphClick = useCallback((index: number) => {
    if (disabled) return;
    
    setCurrentParagraph(index);
    onParagraphClick?.(index);
  }, [disabled, setCurrentParagraph, onParagraphClick]);

  // Manejar reproducción de texto completo
  const handlePlayFullText = useCallback(async () => {
    if (disabled || !doc.cleanText.trim()) return;
    
    try {
      await playText(doc.cleanText);
    } catch (error) {
      console.error('Error reproduciendo texto completo:', error);
    }
  }, [disabled, doc.cleanText, playText]);

  // Manejar reproducción de párrafos
  const handlePlayParagraphs = useCallback(async () => {
    if (disabled || doc.paragraphs.length === 0) return;
    
    try {
      await playParagraphs(doc.paragraphs, doc.currentParagraph);
    } catch (error) {
      console.error('Error reproduciendo párrafos:', error);
    }
  }, [disabled, doc.paragraphs, doc.currentParagraph, playParagraphs]);

  // Manejar reproducción de resumen
  const handlePlaySummary = useCallback(async () => {
    if (disabled || !doc.summary.trim()) return;
    
    try {
      await playText(doc.summary);
    } catch (error) {
      console.error('Error reproduciendo resumen:', error);
    }
  }, [disabled, doc.summary, playText]);

  // Manejar pausa/reanudación
  const handleTogglePlayback = useCallback(() => {
    if (tts.paused) {
      resumeTTS();
    } else {
      pauseTTS();
    }
  }, [tts.paused, pauseTTS, resumeTTS]);

  // Manejar detención
  const handleStop = useCallback(() => {
    stopTTS();
  }, [stopTTS]);

  // Scroll automático al párrafo actual
  React.useEffect(() => {
    if (autoScrollToCurrent && paragraphRefs.current[doc.currentParagraph]) {
      paragraphRefs.current[doc.currentParagraph]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [doc.currentParagraph, autoScrollToCurrent]);

  // Renderizar párrafos del texto completo
  const renderTextParagraphs = useCallback(() => {
    if (!doc.cleanText.trim()) {
      return (
        <div className="empty-state text-center py-8 text-gray-500">
          <p>No hay texto disponible</p>
          <p className="text-sm mt-2">Procesa una imagen para ver el texto extraído</p>
        </div>
      );
    }

    // Dividir texto en párrafos si no están divididos
    const paragraphs = doc.paragraphs.length > 0 
      ? doc.paragraphs 
      : doc.cleanText.split('\n').filter(p => p.trim());

    return (
      <div className="text-paragraphs space-y-3">
        {paragraphs.map((paragraph, index) => (
          <div
            key={index}
            ref={(el) => {
              paragraphRefs.current[index] = el;
            }}
            className={`paragraph p-3 rounded border cursor-pointer transition-all ${
              index === doc.currentParagraph
                ? 'bg-blue-100 border-blue-300 ring-2 ring-blue-200'
                : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
            } ${disabled ? 'cursor-default' : ''}`}
            onClick={() => handleParagraphClick(index)}
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-label={`Párrafo ${index + 1}${index === doc.currentParagraph ? ' (actual)' : ''}`}
            aria-pressed={index === doc.currentParagraph ? 'true' : 'false'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleParagraphClick(index);
              }
            }}
          >
            {showParagraphNumbers && (
              <div className="paragraph-number text-xs text-gray-500 mb-1">
                Párrafo {index + 1}
              </div>
            )}
            <p className="paragraph-text text-gray-800 leading-relaxed">
              {paragraph}
            </p>
            {index === doc.currentParagraph && (
              <div className="current-indicator text-xs text-blue-600 mt-1 font-medium">
                ← Párrafo actual
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }, [doc.cleanText, doc.paragraphs, doc.currentParagraph, showParagraphNumbers, disabled, handleParagraphClick]);

  // Renderizar texto original del OCR
  const renderOriginalText = useCallback(() => {
    if (!ocr.text.trim()) {
      return (
        <div className="empty-state text-center py-8 text-gray-500">
          <p>No hay texto original disponible</p>
          <p className="text-sm mt-2">Procesa una imagen para ver el texto original del OCR</p>
        </div>
      );
    }

    return (
      <div className="original-text-content">
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="text-sm text-yellow-700">
            <p className="font-medium">⚠️ Texto Original del OCR:</p>
            <p className="text-xs mt-1">Este es el texto tal como lo detectó el OCR, antes de las correcciones automáticas.</p>
          </div>
        </div>
        <div className="original-text p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <pre className="whitespace-pre-wrap text-gray-800 leading-relaxed font-mono text-sm">
            {ocr.text}
          </pre>
        </div>
      </div>
    );
  }, [ocr.text]);

  // Renderizar resumen
  const renderSummary = useCallback(() => {
    if (!doc.summary.trim()) {
      return (
        <div className="empty-state text-center py-8 text-gray-500">
          <p>No hay resumen disponible</p>
          <p className="text-sm mt-2">Genera un resumen del texto procesado</p>
        </div>
      );
    }

    return (
      <div className="summary-content">
        <div className="summary-header mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            Resumen del documento
          </h3>
          <p className="text-sm text-gray-600">
            {doc.summary.split('.').filter(s => s.trim()).length} oraciones
          </p>
        </div>
        
        <div className="summary-text bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-gray-800 leading-relaxed">
            {doc.summary}
          </p>
        </div>
      </div>
    );
  }, [doc.summary]);

  return (
    <div 
      id={id}
      className={`text-viewer ${className}`}
      role="region"
      aria-label="Visor de texto y resumen"
    >
      {/* Tabs */}
      {showTabs && (
        <div className="tabs-container mb-4" role="tablist">
          <div className="flex border-b border-gray-200">
            <button
              className={`tab-button px-4 py-2 font-medium border-b-2 transition-colors ${
                activeTab === 'text'
                  ? 'border-blue-500 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
              style={fontStyles.button}
              onClick={() => handleTabChange('text')}
              disabled={disabled}
              role="tab"
              aria-selected={activeTab === 'text'}
              aria-controls={`${id}-text-panel`}
              id={`${id}-text-tab`}
            >
              📄 {textTabLabel}
            </button>
            
            <button
              className={`tab-button px-4 py-2 font-medium border-b-2 transition-colors ${
                activeTab === 'original'
                  ? 'border-blue-500 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
              style={fontStyles.button}
              onClick={() => handleTabChange('original')}
              disabled={disabled}
              role="tab"
              aria-selected={activeTab === 'original'}
              aria-controls={`${id}-original-panel`}
              id={`${id}-original-tab`}
            >
              🔍 Texto Original
            </button>
            
            <button
              className={`tab-button px-4 py-2 font-medium border-b-2 transition-colors ${
                activeTab === 'summary'
                  ? 'border-blue-500 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
              style={fontStyles.button}
              onClick={() => handleTabChange('summary')}
              disabled={disabled}
              role="tab"
              aria-selected={activeTab === 'summary'}
              aria-controls={`${id}-summary-panel`}
              id={`${id}-summary-tab`}
            >
              📝 {summaryTabLabel}
            </button>
          </div>
        </div>
      )}

      {/* Controles de reproducción */}
      <div className="playback-controls mb-4 flex justify-center gap-2">
        {activeTab === 'text' ? (
          <>
            <button
              onClick={handlePlayFullText}
              disabled={disabled || !doc.cleanText.trim() || tts.playing}
              className="btn btn-primary btn-sm"
              aria-label="Reproducir texto completo"
            >
              🔊 Reproducir Todo
            </button>
            <button
              onClick={handlePlayParagraphs}
              disabled={disabled || doc.paragraphs.length === 0 || tts.playing}
              className="btn btn-secondary btn-sm"
              aria-label="Reproducir párrafos"
            >
              📖 Reproducir Párrafos
            </button>
          </>
        ) : (
          <button
            onClick={handlePlaySummary}
            disabled={disabled || !doc.summary.trim() || tts.playing}
            className="btn btn-primary btn-sm"
            aria-label="Reproducir resumen"
          >
            🔊 Reproducir Resumen
          </button>
        )}
        
        {tts.playing && (
          <>
            <button
              onClick={handleTogglePlayback}
              disabled={disabled}
              className="btn btn-secondary btn-sm"
              aria-label={tts.paused ? 'Reanudar' : 'Pausar'}
            >
              {tts.paused ? '▶️ Reanudar' : '⏸️ Pausar'}
            </button>
            <button
              onClick={handleStop}
              disabled={disabled}
              className="btn btn-secondary btn-sm"
              aria-label="Detener"
            >
              ⏹️ Detener
            </button>
          </>
        )}
      </div>

      {/* Contenido de tabs */}
      <div 
        className="tab-content"
        style={{ maxHeight }}
        role="tabpanel"
        aria-labelledby={`${id}-${activeTab}-tab`}
        id={`${id}-${activeTab}-panel`}
      >
        <div className="overflow-y-auto" style={{ maxHeight }}>
          {activeTab === 'text' ? renderTextParagraphs() : 
           activeTab === 'original' ? renderOriginalText() : 
           renderSummary()}
        </div>
      </div>

      {/* Información del estado */}
      <div className="text-info mt-4 text-sm text-gray-600">
        <div className="flex justify-between items-center">
          <span>
            {activeTab === 'text' 
              ? `${doc.paragraphs.length || doc.cleanText.split('\n').filter(p => p.trim()).length} párrafos`
              : activeTab === 'original'
              ? 'Texto original del OCR'
              : 'Resumen generado'
            }
          </span>
          
          {activeTab === 'text' && doc.currentParagraph >= 0 && (
            <span className="text-blue-600 font-medium">
              Párrafo actual: {doc.currentParagraph + 1}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default TextViewer;
