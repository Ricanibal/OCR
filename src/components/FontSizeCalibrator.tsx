// Componente de calibrador de tamaño de fuente
import { FontSizeKey, FONT_SIZES } from '../lib/fontSize';

interface FontSizeCalibratorProps {
  onFontSizeChange: (size: FontSizeKey) => void;
  onContinue: () => void;
  currentSize: FontSizeKey;
}

export function FontSizeCalibrator({ onFontSizeChange, onContinue, currentSize }: FontSizeCalibratorProps) {
  const sizes: FontSizeKey[] = ['small', 'normal', 'large', 'xlarge', 'xxlarge'];
  const sizeLabels = {
    small: 'Pequeño (14px)',
    normal: 'Normal (16px)',
    large: 'Grande (20px)',
    xlarge: 'Muy Grande (24px)',
    xxlarge: 'Extra Grande (32px)'
  };
  
  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg max-w-md mx-auto">
      <h2 className="text-4xl font-bold text-gray-900 mb-8 text-center">
        Calibrador de Tamaño
      </h2>
      
      <div className="space-y-6">
        <p className="text-2xl text-gray-700 text-center">
          Selecciona el tamaño de letra más cómodo para ti:
        </p>
        
        <div className="space-y-4">
          {sizes.map((size) => (
            <button
              key={size}
              onClick={() => onFontSizeChange(size)}
              className={`w-full p-6 rounded-xl border-4 transition-all ${
                currentSize === size
                  ? 'border-blue-500 bg-blue-50 text-blue-900'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="text-center">
                <div 
                  className="font-bold mb-2"
                  style={{ fontSize: `${FONT_SIZES[size].multiplier}px` }}
                >
                  {sizeLabels[size]}
                </div>
                <div 
                  className="text-gray-600"
                  style={{ fontSize: `${FONT_SIZES[size].multiplier * 0.6}px` }}
                >
                  Ejemplo de texto
                </div>
              </div>
            </button>
          ))}
        </div>
        
        <div className="pt-4 border-t border-gray-200">
          <button
            onClick={onContinue}
            className="w-full bg-blue-600 text-white py-4 px-6 rounded-xl text-2xl font-semibold hover:bg-blue-700 transition-colors"
          >
            Continuar con este tamaño
          </button>
        </div>
      </div>
    </div>
  );
}
