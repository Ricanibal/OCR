import React, { useCallback, useEffect } from 'react';
import { useTTSStore } from '@/store/useAppStore';
import { listVoices } from '@/lib/speech';
import { useFontSize } from '@/lib/fontSize';

// Tipos TypeScript estrictos
interface TtsControlsProps {
  /** ID único para el componente */
  id?: string;
  /** Clase CSS adicional */
  className?: string;
  /** Texto del botón play */
  playButtonText?: string;
  /** Texto del botón pause */
  pauseButtonText?: string;
  /** Texto del botón stop */
  stopButtonText?: string;
  /** Texto del botón resume */
  resumeButtonText?: string;
  /** Label para selector de voz */
  voiceLabel?: string;
  /** Label para control de velocidad */
  rateLabel?: string;
  /** Label para control de tono */
  pitchLabel?: string;
  /** Mostrar controles avanzados */
  showAdvancedControls?: boolean;
  /** Deshabilitar componente */
  disabled?: boolean;
  /** Callback cuando cambia la configuración */
  onConfigChange?: (config: { rate: number; pitch: number; voiceId: string | null }) => void;
  /** Callback cuando se reproduce */
  onPlay?: () => void;
  /** Callback cuando se pausa */
  onPause?: () => void;
  /** Callback cuando se detiene */
  onStop?: () => void;
}

export const TtsControls: React.FC<TtsControlsProps> = ({
  id = 'tts-controls',
  className = '',
  playButtonText = 'Reproducir',
  pauseButtonText = 'Pausar',
  stopButtonText = 'Detener',
  resumeButtonText = 'Reanudar',
  voiceLabel = 'Voz',
  rateLabel = 'Velocidad',
  pitchLabel = 'Tono',
  showAdvancedControls = true,
  disabled = false,
  onConfigChange,
  onPlay,
  onPause,
  onStop,
}) => {
  const { tts, setTTSRate, setTTSPitch, setTTSVoice, pauseTTS, resumeTTS, stopTTS } = useTTSStore();
  const { currentSize } = useFontSize();
  const [availableVoices, setAvailableVoices] = React.useState<Array<{ voiceURI: string; name: string }>>([]);
  
  // Estilos de fuente accesibles
  const fontStyles = {
    heading: { fontSize: `${Math.min(currentSize.multiplier * 1.5, 32)}px` },
    subheading: { fontSize: `${Math.min(currentSize.multiplier * 1.25, 24)}px` },
    body: { fontSize: `${currentSize.multiplier}px` },
    button: { fontSize: `${Math.min(currentSize.multiplier * 1.1, 20)}px` },
    small: { fontSize: `${Math.max(currentSize.multiplier * 0.8, 12)}px` },
    label: { fontSize: `${currentSize.multiplier}px` },
  };

  // Cargar voces disponibles
  useEffect(() => {
    const loadVoices = () => {
      try {
        const voices = listVoices('es');
        setAvailableVoices(voices.map(v => ({
          voiceURI: v.voice.voiceURI,
          name: v.name,
        })));
      } catch (error) {
        console.warn('Error cargando voces:', error);
      }
    };

    loadVoices();
    
    // Recargar voces cuando cambien
    const interval = setInterval(loadVoices, 2000);
    return () => clearInterval(interval);
  }, []);

  // Manejar cambio de configuración
  const handleConfigChange = useCallback(() => {
    onConfigChange?.({
      rate: tts.rate,
      pitch: tts.pitch,
      voiceId: tts.voiceId,
    });
  }, [tts.rate, tts.pitch, tts.voiceId, onConfigChange]);

  // Manejar cambio de velocidad
  const handleRateChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const rate = parseFloat(event.target.value);
    setTTSRate(rate);
    handleConfigChange();
  }, [setTTSRate, handleConfigChange]);

  // Manejar cambio de tono
  const handlePitchChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const pitch = parseFloat(event.target.value);
    setTTSPitch(pitch);
    handleConfigChange();
  }, [setTTSPitch, handleConfigChange]);

  // Manejar cambio de voz
  const handleVoiceChange = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
    const voiceId = event.target.value || null;
    setTTSVoice(voiceId);
    handleConfigChange();
  }, [setTTSVoice, handleConfigChange]);

  // Manejar pausa
  const handlePause = useCallback(() => {
    pauseTTS();
    onPause?.();
  }, [pauseTTS, onPause]);

  // Manejar reanudación
  const handleResume = useCallback(() => {
    resumeTTS();
    onPlay?.();
  }, [resumeTTS, onPlay]);

  // Manejar detención
  const handleStop = useCallback(() => {
    stopTTS();
    onStop?.();
  }, [stopTTS, onStop]);

  // Determinar texto del botón principal
  const getMainButtonText = () => {
    if (tts.playing) {
      return tts.paused ? resumeButtonText : pauseButtonText;
    }
    return playButtonText;
  };

  // Determinar función del botón principal
  const handleMainButtonClick = () => {
    if (tts.playing) {
      if (tts.paused) {
        handleResume();
      } else {
        handlePause();
      }
    } else {
      // Si no está reproduciendo, llamar a onPlay
      onPlay?.();
    }
  };

  // Determinar aria-pressed para el botón principal
  const getMainButtonAriaPressed = () => {
    if (tts.playing) {
      return tts.paused ? 'false' : 'true';
    }
    return 'false';
  };

  return (
    <div 
      id={id}
      className={`tts-controls ${className}`}
      role="region"
      aria-label="Controles de síntesis de voz"
    >
      {/* Controles principales */}
      <div className="main-controls mb-4">
        <div className="flex justify-center gap-2">
          <button
            onClick={handleMainButtonClick}
            disabled={disabled}
            className={`btn ${
              tts.playing && !tts.paused ? 'btn-secondary' : 'btn-primary'
            }`}
            style={fontStyles.button}
            aria-label={getMainButtonText()}
            aria-pressed={getMainButtonAriaPressed()}
          >
            {tts.playing && !tts.paused ? '⏸️' : tts.paused ? '▶️' : '▶️'} {getMainButtonText()}
          </button>
          
          <button
            onClick={handleStop}
            disabled={disabled || !tts.playing}
            className="btn btn-secondary"
            style={fontStyles.button}
            aria-label={stopButtonText}
          >
            ⏹️ {stopButtonText}
          </button>
        </div>
      </div>

      {/* Estado de reproducción */}
      <div className="playback-status text-center mb-4">
        <div 
          className="status-indicator"
          role="status"
          aria-live="polite"
        >
          {tts.playing ? (
            <p 
              className={`${
                tts.paused ? 'text-yellow-600' : 'text-green-600'
              }`}
              style={fontStyles.small}
            >
              {tts.paused ? '⏸️ Pausado' : '🔊 Reproduciendo'}
            </p>
          ) : (
            <p 
              className="text-gray-500"
              style={fontStyles.small}
            >
              ⏹️ Detenido
            </p>
          )}
        </div>
      </div>

      {/* Controles avanzados */}
      {showAdvancedControls && (
        <div className="advanced-controls space-y-4">
          {/* Selector de voz */}
          <div className="voice-control">
            <label 
              htmlFor={`${id}-voice`}
              className="block font-medium text-gray-700 mb-1"
              style={fontStyles.label}
            >
              {voiceLabel}:
            </label>
            <select
              id={`${id}-voice`}
              value={tts.voiceId || ''}
              onChange={handleVoiceChange}
              disabled={disabled}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              style={fontStyles.body}
              aria-describedby={`${id}-voice-help`}
            >
              <option value="">Voz por defecto</option>
              {availableVoices.map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {voice.name}
                </option>
              ))}
            </select>
            <div 
              id={`${id}-voice-help`} 
              className="text-gray-500 mt-1"
              style={fontStyles.small}
            >
              Selecciona una voz para la síntesis de texto
            </div>
          </div>

          {/* Control de velocidad */}
          <div className="rate-control">
            <label 
              htmlFor={`${id}-rate`}
              className="block font-medium text-gray-700 mb-1"
              style={fontStyles.label}
            >
              {rateLabel}: {tts.rate}x
            </label>
            <input
              id={`${id}-rate`}
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={tts.rate}
              onChange={handleRateChange}
              disabled={disabled}
              className="w-full"
              aria-describedby={`${id}-rate-help`}
            />
            <div 
              id={`${id}-rate-help`} 
              className="text-gray-500 mt-1"
              style={fontStyles.small}
            >
              Velocidad de reproducción (0.5x - 2.0x)
            </div>
          </div>

          {/* Control de tono */}
          <div className="pitch-control">
            <label 
              htmlFor={`${id}-pitch`}
              className="block font-medium text-gray-700 mb-1"
              style={fontStyles.label}
            >
              {pitchLabel}: {tts.pitch}x
            </label>
            <input
              id={`${id}-pitch`}
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={tts.pitch}
              onChange={handlePitchChange}
              disabled={disabled}
              className="w-full"
              aria-describedby={`${id}-pitch-help`}
            />
            <div 
              id={`${id}-pitch-help`} 
              className="text-gray-500 mt-1"
              style={fontStyles.small}
            >
              Tono de la voz (0.5x - 2.0x)
            </div>
          </div>
        </div>
      )}

      {/* Información de configuración actual */}
      <div className="config-info mt-4 p-3 bg-gray-50 rounded">
        <h4 
          className="font-medium text-gray-700 mb-2"
          style={fontStyles.body}
        >
          Configuración actual:
        </h4>
        <ul 
          className="space-y-1 text-gray-600"
          style={fontStyles.body}
        >
          <li>
            <strong>Voz:</strong> {
              availableVoices.find(v => v.voiceURI === tts.voiceId)?.name || 'Por defecto'
            }
          </li>
          <li>
            <strong>Velocidad:</strong> {tts.rate}x
          </li>
          <li>
            <strong>Tono:</strong> {tts.pitch}x
          </li>
          <li>
            <strong>Estado:</strong> {
              tts.playing 
                ? (tts.paused ? 'Pausado' : 'Reproduciendo')
                : 'Detenido'
            }
          </li>
        </ul>
      </div>

      {/* Nota sobre uso */}
      <div 
        className="usage-note mt-4 text-gray-500 text-center"
        style={fontStyles.small}
      >
        <p>
          💡 Los controles de reproducción requieren que haya texto disponible para reproducir.
          Usa los botones de reproducción en las secciones de texto o resumen.
        </p>
      </div>
    </div>
  );
};

export default TtsControls;
