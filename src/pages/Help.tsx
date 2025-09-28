// Página de ayuda con instrucciones claras para personas con discapacidad visual
import { useNavigate } from 'react-router-dom';
import { useFontSize } from '../lib/fontSize';

function HelpPage() {
  const navigate = useNavigate();
  const { currentSize } = useFontSize();
  
  const steps = [
    {
      number: 1,
      title: 'Calibrar Tamaño de Letra',
      description: 'Primero selecciona el tamaño de letra más cómodo para ti. Puedes cambiarlo en cualquier momento desde Configuración.',
      icon: '🔍'
    },
    {
      number: 2,
      title: 'Tomar Foto',
      description: 'Usa el botón grande "Tomar Foto" para capturar el texto que quieres leer. La aplicación abrirá la cámara automáticamente.',
      icon: '📷'
    },
    {
      number: 3,
      title: 'Procesar Imagen',
      description: 'La aplicación procesará la imagen automáticamente para extraer el texto. Esto puede tomar unos segundos.',
      icon: '⚙️'
    },
    {
      number: 4,
      title: 'Escuchar Texto',
      description: 'Una vez procesado, el texto se leerá automáticamente. Puedes controlar la velocidad y pausar cuando quieras.',
      icon: '🔊'
    }
  ];
  
  const tips = [
    {
      title: 'Mejor Calidad',
      description: 'Para mejores resultados, mantén la cámara estable y asegúrate de que el texto esté bien iluminado.',
      icon: '💡'
    },
    {
      title: 'Texto Claro',
      description: 'Funciona mejor con texto impreso claro y contrastado. Evita textos muy pequeños o borrosos.',
      icon: '📖'
    },
    {
      title: 'Controles de Voz',
      description: 'Puedes usar comandos de voz para controlar la reproducción: "pausa", "continuar", "repetir".',
      icon: '🎤'
    },
    {
      title: 'Accesibilidad',
      description: 'La aplicación está diseñada para ser completamente accesible con lectores de pantalla.',
      icon: '♿'
    }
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
              Ayuda
            </h1>
            <div className="w-20" /> {/* Spacer */}
          </div>
        </div>
      </header>
      
      {/* Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Introducción */}
        <div className="bg-white rounded-3xl p-8 mb-8 shadow-lg">
          <h2 
            className="font-bold text-gray-900 mb-6 text-center"
            style={{ fontSize: `${currentSize.multiplier * 1.3}px` }}
          >
            Cómo Funciona la Aplicación
          </h2>
          <p 
            className="text-gray-700 text-center leading-relaxed"
            style={{ fontSize: `${currentSize.multiplier}px`, lineHeight: `${currentSize.multiplier * 1.6}px` }}
          >
            Esta aplicación está diseñada para ayudarte a leer texto de imágenes y documentos. 
            Sigue estos pasos simples para usar la aplicación:
          </p>
        </div>
        
        {/* Pasos */}
        <div className="space-y-6 mb-8">
          {steps.map((step) => (
            <div key={step.number} className="bg-white rounded-3xl p-8 shadow-lg">
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0">
                  <div 
                    className="bg-blue-600 text-white rounded-full flex items-center justify-center font-bold"
                    style={{ 
                      width: `${currentSize.multiplier * 2}px`, 
                      height: `${currentSize.multiplier * 2}px`,
                      fontSize: `${currentSize.multiplier * 0.8}px`
                    }}
                  >
                    {step.number}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-4">
                    <span 
                      className="text-4xl"
                      style={{ fontSize: `${currentSize.multiplier * 1.2}px` }}
                    >
                      {step.icon}
                    </span>
                    <h3 
                      className="font-bold text-gray-900"
                      style={{ fontSize: `${currentSize.multiplier * 1.1}px` }}
                    >
                      {step.title}
                    </h3>
                  </div>
                  <p 
                    className="text-gray-700 leading-relaxed"
                    style={{ fontSize: `${currentSize.multiplier}px`, lineHeight: `${currentSize.multiplier * 1.6}px` }}
                  >
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Consejos */}
        <div className="bg-white rounded-3xl p-8 shadow-lg">
          <h3 
            className="font-bold text-gray-900 mb-6 text-center"
            style={{ fontSize: `${currentSize.multiplier * 1.2}px` }}
          >
            Consejos Útiles
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tips.map((tip, index) => (
              <div key={index} className="bg-gray-50 rounded-2xl p-6">
                <div className="flex items-start space-x-4">
                  <span 
                    className="text-3xl"
                    style={{ fontSize: `${currentSize.multiplier * 1}px` }}
                  >
                    {tip.icon}
                  </span>
                  <div>
                    <h4 
                      className="font-semibold text-gray-900 mb-2"
                      style={{ fontSize: `${currentSize.multiplier * 0.9}px` }}
                    >
                      {tip.title}
                    </h4>
                    <p 
                      className="text-gray-700"
                      style={{ fontSize: `${currentSize.multiplier * 0.8}px`, lineHeight: `${currentSize.multiplier * 1.4}px` }}
                    >
                      {tip.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Botón de acción */}
        <div className="text-center mt-8">
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-12 py-6 rounded-2xl hover:bg-blue-700 transition-colors font-semibold"
            style={{ fontSize: `${currentSize.multiplier * 1.1}px` }}
          >
            Comenzar a Usar la Aplicación
          </button>
        </div>
      </main>
    </div>
  );
}

export default HelpPage;
