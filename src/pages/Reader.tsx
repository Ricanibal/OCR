import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TextViewer from '../components/TextViewer';
import TtsControls from '../components/TtsControls';
import SummaryPanel from '../components/SummaryPanel';
import { useDocStore, useTTSStore } from '../store/useAppStore';
import { useFontSize } from '../lib/fontSize';

// Iconos SVG como componentes
const PlayIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h1m4 0h1m-6-8h8a2 2 0 012 2v8a2 2 0 01-2 2H8a2 2 0 01-2-2V6a2 2 0 012-2z" />
  </svg>
);

const PauseIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const StopIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 10h6v4H9z" />
  </svg>
);

const MenuIcon = () => (
  <svg className="feather feather-menu" fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24">
    <line x1="3" x2="21" y1="12" y2="12"></line>
    <line x1="3" x2="21" y1="6" y2="6"></line>
    <line x1="3" x2="21" y1="18" y2="18"></line>
  </svg>
);

const LogoIcon = () => (
  <svg className="h-8 w-8 text-primary-600" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93s3.05-7.44 7-7.93v15.86zm2-15.86c1.03.13 2 .45 2.87.93L15.87 5c-1.03-.13-2-.45-2.87-.93zM12 4.07c-1.03.13-2 .45-2.87.93L12 6.87l2.87-1.87c-.87-.48-1.84-.8-2.87-.93zM8.13 5.93C7.26 6.45 6.45 7.26 5.93 8.13L8.13 5.93zm9.74 0l-2.2 2.2c.52.92.84 1.99.93 3.13h2.14c-.18-1.49-.78-2.83-1.67-3.93zM12 10.87L9.13 8.01c-.87.48-1.59 1.2-1.99 2.06h3.86v.8zm0 2.26v3.86c.86-.4 1.58-1.12 1.99-2.06H12v-1.8zM15.87 19c.87-.48 1.59-1.2 1.99-2.06h-3.86v-2.26L12 17.13l-2.87 1.87c.87.48 1.84.8 2.87.93zm-3.74-5.8h-2.14c.18 1.49.78 2.83 1.67 3.93l2.2-2.2c-.52-.92-.84-1.99-.93-3.13z"/>
  </svg>
);

// Tipos TypeScript estrictos
interface ReaderPageProps {
  /** ID único para el componente */
  id?: string;
  /** Clase CSS adicional */
  className?: string;
}

export const ReaderPage: React.FC<ReaderPageProps> = () => {
  const navigate = useNavigate();
  const { doc } = useDocStore();
  const { tts, playText, pauseTTS, stopTTS } = useTTSStore();
  const { currentSize } = useFontSize();
  const [summaryPlaying, setSummaryPlaying] = useState(false);
  
  // Estilos de fuente accesibles
  const fontStyles = {
    heading: { fontSize: `${Math.min(currentSize.multiplier * 1.5, 32)}px` },
    subheading: { fontSize: `${Math.min(currentSize.multiplier * 1.25, 24)}px` },
    body: { fontSize: `${currentSize.multiplier}px` },
    button: { fontSize: `${Math.min(currentSize.multiplier * 1.1, 20)}px` },
    small: { fontSize: `${Math.max(currentSize.multiplier * 0.8, 12)}px` },
    label: { fontSize: `${currentSize.multiplier}px` },
  };

  // Manejar reproducción del resumen
  const handlePlaySummary = async () => {
    if (doc.summary && doc.summary.trim().length > 0) {
      setSummaryPlaying(true);
      try {
        await playText(doc.summary);
      } catch (error) {
        console.error('Error reproduciendo resumen:', error);
      } finally {
        setSummaryPlaying(false);
      }
    }
  };

  const handlePauseSummary = () => {
    pauseTTS();
    setSummaryPlaying(false);
  };

  const handleStopSummary = () => {
    stopTTS();
    setSummaryPlaying(false);
  };

  // Determinar si hay contenido para leer
  const hasContent = doc.cleanText.trim().length > 0;
  const hasSummary = doc.summary && doc.summary.trim().length > 0;

  return (
    <div className="bg-gray-50 font-sans text-gray-800">
      <div className="flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-sm sticky top-0 z-50 border-b border-primary-200">
          <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <LogoIcon />
              <h1 
                className="font-bold text-gray-900"
                style={fontStyles.heading}
              >
                OCR-TTS Accesible
              </h1>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <button 
                onClick={() => navigate('/')}
                className="font-medium hover:text-primary-600 transition-colors"
                style={fontStyles.small}
              >
                Inicio
              </button>
              <button 
                onClick={() => navigate('/settings')}
                className="font-medium hover:text-primary-600 transition-colors"
                style={fontStyles.small}
              >
                Configuración
              </button>
              <button 
                className="font-medium hover:text-primary-600 transition-colors"
                style={fontStyles.small}
              >
                Ayuda
              </button>
            </div>
            <button className="md:hidden text-gray-900">
              <MenuIcon />
            </button>
          </nav>
        </header>

        {/* Main Content */}
        <main className="flex-grow container mx-auto px-6 py-8">
          {!hasContent ? (
            /* Estado sin contenido */
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📄</div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                No hay contenido para leer
              </h2>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Primero necesitas procesar una imagen en la página de inicio para extraer texto.
              </p>
              <button
                onClick={() => navigate('/')}
                className="bg-primary-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-primary-700 transition-all duration-300"
              >
                🏠 Volver al Inicio
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              {/* Columna Izquierda */}
              <div className="flex flex-col gap-8">
                {/* Hero Section */}
                <div className="text-center lg:text-left">
                  <h2 className="text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight">
                    Lector de Texto
                  </h2>
                  <p className="mt-4 text-lg text-gray-600">
                    Escucha el contenido extraído con síntesis de voz natural y navega por el texto.
                  </p>
                </div>

                {/* Información del documento */}
                <div className="bg-white border border-primary-200 rounded-xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Información del Documento</h3>
                  <div className="grid grid-cols-1 gap-4 text-sm">
                    <div className="bg-gray-50 p-3 rounded">
                      <div className="font-medium text-gray-700">Párrafos</div>
                      <div className="text-lg font-semibold text-blue-600">
                        {doc.paragraphs.length || doc.cleanText.split('\n').filter(p => p.trim()).length}
                      </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded">
                      <div className="font-medium text-gray-700">Palabras</div>
                      <div className="text-lg font-semibold text-green-600">
                        {doc.cleanText.split(/\s+/).filter(w => w.trim()).length}
                      </div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded">
                      <div className="font-medium text-gray-700">Caracteres</div>
                      <div className="text-lg font-semibold text-purple-600">
                        {doc.cleanText.length}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Controles TTS */}
                <div className="bg-white border border-primary-200 rounded-xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Configuración de Voz</h3>
                  <TtsControls
                    id="reader-tts-controls"
                    showAdvancedControls={true}
                    onConfigChange={(config) => {
                      console.log('Configuración TTS en Reader:', config);
                    }}
                    onPlay={() => console.log('Reproduciendo desde Reader...')}
                    onPause={() => console.log('Pausado desde Reader')}
                    onStop={() => console.log('Detenido desde Reader')}
                  />
                </div>
              </div>

              {/* Columna Derecha */}
              <div className="flex flex-col gap-8">
                {/* Visor de texto */}
                <div className="bg-white border border-primary-200 rounded-xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Contenido Extraído</h3>
                  <TextViewer
                    id="reader-text-viewer"
                    showTabs={true}
                    showParagraphNumbers={true}
                    autoScrollToCurrent={true}
                    maxHeight="400px"
                    onTabChange={(tab) => {
                      console.log('Tab cambiado en Reader:', tab);
                    }}
                    onParagraphClick={(index) => {
                      console.log('Párrafo seleccionado en Reader:', index);
                    }}
                  />
                </div>

                {/* Panel de resumen unificado */}
                <div className="bg-white border border-primary-200 rounded-xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Generar Resumen</h3>
                  
                  {/* Controles de generación */}
                  <div className="mb-6">
                    <SummaryPanel
                      id="reader-summary-panel"
                      minSentences={1}
                      maxSentences={8}
                      defaultSentences={3}
                      showStats={false}
                      showCopyButton={false}
                      onSummaryGenerated={(_summary, sentenceCount) => {
                        console.log('Resumen generado en Reader:', sentenceCount, 'oraciones');
                      }}
                      onSentenceCountChange={(count) => {
                        console.log('Número de oraciones en Reader:', count);
                      }}
                    />
                  </div>

                  {/* Resumen generado con TTS */}
                  {hasSummary && (
                    <div className="border-t border-gray-200 pt-6">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-md font-semibold text-gray-900">Resumen Generado</h4>
                        <button
                          onClick={() => {
                            if (doc.summary) {
                              navigator.clipboard.writeText(doc.summary);
                            }
                          }}
                          className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          Copiar
                        </button>
                      </div>
                      
                      {/* Texto del resumen */}
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                        <p className="text-gray-700 text-sm leading-relaxed">
                          {doc.summary}
                        </p>
                      </div>

                      {/* Estadísticas del resumen */}
                      <div className="mb-4">
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Estadísticas del resumen:</h5>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                          <div className="bg-gray-50 p-2 rounded">
                            <div className="text-gray-600">Oraciones</div>
                            <div className="font-semibold text-blue-600">
                              {doc.summary.split('.').filter(s => s.trim()).length}
                            </div>
                          </div>
                          <div className="bg-gray-50 p-2 rounded">
                            <div className="text-gray-600">Caracteres</div>
                            <div className="font-semibold text-green-600">
                              {doc.summary.length}
                            </div>
                          </div>
                          <div className="bg-gray-50 p-2 rounded">
                            <div className="text-gray-600">Palabras</div>
                            <div className="font-semibold text-purple-600">
                              {doc.summary.split(/\s+/).filter(w => w.trim()).length}
                            </div>
                          </div>
                          <div className="bg-gray-50 p-2 rounded">
                            <div className="text-gray-600">Compresión</div>
                            <div className="font-semibold text-orange-600">
                              {Math.round((1 - doc.summary.length / doc.cleanText.length) * 100)}%
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-xs text-green-600">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                          </svg>
                          Buena compresión
                        </div>
                      </div>

                      {/* Controles TTS */}
                      <div className="flex flex-col sm:flex-row gap-3">
                        <button
                          onClick={summaryPlaying ? handlePauseSummary : handlePlaySummary}
                          disabled={!hasSummary}
                          className="flex-1 flex items-center justify-center gap-2 bg-primary-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {summaryPlaying ? <PauseIcon /> : <PlayIcon />}
                          <span>{summaryPlaying ? 'Pausar' : 'Escuchar'} Resumen</span>
                        </button>
                        <button
                          onClick={handleStopSummary}
                          disabled={!summaryPlaying}
                          className="flex-1 flex items-center justify-center gap-2 bg-primary-100 text-primary-600 font-bold py-3 px-4 rounded-lg hover:bg-primary-200 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <StopIcon />
                          <span>Detener</span>
                        </button>
                      </div>

                      {/* Estado de reproducción */}
                      {summaryPlaying && (
                        <div className="mt-4 p-3 bg-primary-50 rounded-lg">
                          <div className="flex items-center gap-2 text-primary-700">
                            <div className="animate-pulse text-primary-600">🔊</div>
                            <span className="text-sm font-medium">Reproduciendo resumen...</span>
                          </div>
                        </div>
                      )}

                      {/* Información adicional */}
                      <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                        <div className="flex items-start gap-2 text-yellow-700">
                          <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                          <span className="text-xs">
                            El resumen se genera usando técnicas de extracción automática. Ajusta el número de oraciones según tus necesidades.
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Estado de reproducción global */}
          {tts.playing && (
            <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-center justify-center gap-3">
                <div className="animate-pulse text-blue-600 text-lg">🔊</div>
                <div className="text-blue-800">
                  <p className="font-medium">
                    {tts.paused ? 'Pausado' : 'Reproduciendo'}
                  </p>
                  <p className="text-sm">
                    {tts.paused ? 'Presiona reanudar para continuar' : 'El contenido se está reproduciendo'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-primary-200">
          <div className="container mx-auto px-6 py-6 text-center text-sm text-gray-500">
            <p>© 2024 OCR-TTS Accesible. Todos los derechos reservados.</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default ReaderPage;
