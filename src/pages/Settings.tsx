// Página de configuración simplificada para personas con discapacidad visual
import { useNavigate } from 'react-router-dom';
import { useFontSize, FontSizeKey, FONT_SIZES } from '../lib/fontSize';
import { useTTSStore } from '../store/useAppStore';

function SettingsPage() {
  const navigate = useNavigate();
  const { fontSize, setFontSize, currentSize } = useFontSize();
  const { tts, setTTSRate } = useTTSStore();
  
  const fontSizes: FontSizeKey[] = ['small', 'normal', 'large', 'xlarge', 'xxlarge'];
  const fontSizeLabels = {
    small: 'Pequeño (14px)',
    normal: 'Normal (16px)',
    large: 'Grande (20px)',
    xlarge: 'Muy Grande (24px)',
    xxlarge: 'Extra Grande (32px)'
  };
  
  const speeds = [
    { value: 0.5, label: 'Muy Lento' },
    { value: 0.75, label: 'Lento' },
    { value: 1.0, label: 'Normal' },
    { value: 1.25, label: 'Rápido' },
    { value: 1.5, label: 'Muy Rápido' }
  ];
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <button
              onClick={() => navigate('/')}
              className="p-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-colors"
              style={{ fontSize: `${currentSize.multiplier * 0.9}px` }}
            >
              ← Volver
            </button>
            <h1 
              className="font-bold text-gray-900"
              style={{ fontSize: `${currentSize.multiplier * 1.5}px` }}
            >
              Configuración
            </h1>
            <div className="w-20" /> {/* Spacer */}
          </div>
        </div>
      </header>
      
      {/* Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Tamaño de Letra */}
        <div className="bg-white rounded-3xl p-8 mb-8 shadow-lg">
          <h2 
            className="font-bold text-gray-900 mb-6"
            style={{ fontSize: `${currentSize.multiplier * 1.3}px` }}
          >
            Tamaño de Letra
          </h2>
          <p 
            className="text-gray-700 mb-6"
            style={{ fontSize: `${currentSize.multiplier}px`, lineHeight: `${currentSize.multiplier * 1.6}px` }}
          >
            Selecciona el tamaño de letra más cómodo para leer:
          </p>
          
          <div className="space-y-4">
            {fontSizes.map((size) => (
              <button
                key={size}
                onClick={() => setFontSize(size)}
                className={`w-full p-6 rounded-2xl border-4 transition-all ${
                  fontSize === size
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div 
                      className="font-semibold mb-2"
                      style={{ fontSize: `${FONT_SIZES[size].multiplier}px` }}
                    >
                      {fontSizeLabels[size]}
                    </div>
                    <div 
                      className="text-gray-600"
                      style={{ fontSize: `${FONT_SIZES[size].multiplier * 0.7}px` }}
                    >
                      Ejemplo de texto con este tamaño
                    </div>
                  </div>
                  {fontSize === size && (
                    <div 
                      className="text-blue-600 font-bold"
                      style={{ fontSize: `${currentSize.multiplier * 1.2}px` }}
                    >
                      ✓
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
        
        {/* Velocidad de Lectura */}
        <div className="bg-white rounded-3xl p-8 mb-8 shadow-lg">
          <h2 
            className="font-bold text-gray-900 mb-6"
            style={{ fontSize: `${currentSize.multiplier * 1.3}px` }}
          >
            Velocidad de Lectura
          </h2>
          <p 
            className="text-gray-700 mb-6"
            style={{ fontSize: `${currentSize.multiplier}px`, lineHeight: `${currentSize.multiplier * 1.6}px` }}
          >
            Ajusta qué tan rápido se lee el texto:
          </p>
          
          <div className="space-y-4">
            {speeds.map((speed) => (
              <button
                key={speed.value}
                onClick={() => setTTSRate(speed.value)}
                className={`w-full p-6 rounded-2xl border-4 transition-all ${
                  Math.abs(tts.rate - speed.value) < 0.1
                    ? 'border-green-500 bg-green-50 text-green-900'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div 
                      className="font-semibold mb-2"
                      style={{ fontSize: `${currentSize.multiplier}px` }}
                    >
                      {speed.label}
                    </div>
                    <div 
                      className="text-gray-600"
                      style={{ fontSize: `${currentSize.multiplier * 0.7}px` }}
                    >
                      Velocidad: {speed.value}x
                    </div>
                  </div>
                  {Math.abs(tts.rate - speed.value) < 0.1 && (
                    <div 
                      className="text-green-600 font-bold"
                      style={{ fontSize: `${currentSize.multiplier * 1.2}px` }}
                    >
                      ✓
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
        
        {/* Botones de acción */}
        <div className="flex space-x-4">
          <button
            onClick={() => navigate('/')}
            className="flex-1 bg-blue-600 text-white py-6 px-8 rounded-2xl hover:bg-blue-700 transition-colors font-semibold"
            style={{ fontSize: `${currentSize.multiplier * 1.1}px` }}
          >
            Guardar y Volver
          </button>
          <button
            onClick={() => {
              setFontSize('normal');
              setTTSRate(1.0);
            }}
            className="flex-1 bg-gray-600 text-white py-6 px-8 rounded-2xl hover:bg-gray-700 transition-colors font-semibold"
            style={{ fontSize: `${currentSize.multiplier * 1.1}px` }}
          >
            Restaurar Predeterminados
          </button>
        </div>
      </main>
    </div>
  );
}

export default SettingsPage;