import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { FontSizeCalibrator } from '../components/FontSizeCalibrator';
import { useFontSize } from '../lib/fontSize';
import { HamburgerMenu, HamburgerButton } from '../components/HamburgerMenu';
import CameraInput from '../components/CameraInput';
import TtsControls from '../components/TtsControls';
import SummaryPanel from '../components/SummaryPanel';

export function Home() {
  const { fontSize, setFontSize, currentSize } = useFontSize();
  const { image, setImage, ocr, startOCR, resetOCR } = useAppStore();
  const { playText } = useAppStore();
  
  const [showCalibrator, setShowCalibrator] = useState(true);
  const [showHamburgerMenu, setShowHamburgerMenu] = useState(false);
  
  // Estilos de fuente más proporcionados
  const fontStyles = {
    heading: { fontSize: `${Math.min(currentSize.multiplier * 1.5, 32)}px` },
    subheading: { fontSize: `${Math.min(currentSize.multiplier * 1.25, 24)}px` },
    body: { fontSize: `${currentSize.multiplier}px` },
    button: { fontSize: `${Math.min(currentSize.multiplier * 1.1, 20)}px` },
    small: { fontSize: `${Math.max(currentSize.multiplier * 0.8, 12)}px` },
  };
  
  const handleProcessImage = async (imageBlob: Blob) => {
    setImage(imageBlob);
    await startOCR(imageBlob);
  };
  
  const handleReset = () => {
    resetOCR();
    setImage(undefined);
    setShowCalibrator(true);
  };
  
  // Si está en proceso de calibración
  if (showCalibrator) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <FontSizeCalibrator 
          onFontSizeChange={setFontSize}
          onContinue={() => setShowCalibrator(false)}
          currentSize={fontSize}
        />
        <div className="fixed top-6 right-6">
          <HamburgerButton 
            onClick={() => setShowHamburgerMenu(true)}
            currentFontSize={fontSize}
          />
        </div>
        <HamburgerMenu
          isOpen={showHamburgerMenu}
          onClose={() => setShowHamburgerMenu(false)}
          currentFontSize={fontSize}
          onFontSizeChange={setFontSize}
        />
      </div>
    );
  }
  
  // Si no hay imagen, mostrar landing para tomar foto
  if (!image) {
  return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-4xl mx-auto px-6 py-6">
            <div className="flex justify-between items-center">
              <button 
                onClick={() => setShowCalibrator(true)}
                className="p-4 bg-gray-600 text-white rounded-2xl hover:bg-gray-700 transition-colors"
                style={{ fontSize: `${currentSize.multiplier * 0.9}px` }}
              >
                🔍 Ajustar Tamaño
              </button>
              <h1 
                className="font-bold text-gray-900"
                style={fontStyles.heading}
              >
                OCR-TTS Accesible 9
              </h1>
              <HamburgerButton 
                onClick={() => setShowHamburgerMenu(true)}
                currentFontSize={fontSize}
              />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-6 py-12">
          <div className="text-center">
              {/* Hero Section */}
            <div className="bg-white rounded-3xl p-12 shadow-lg mb-8">
              <div 
                className="text-6xl mb-8"
                style={{ fontSize: `${currentSize.multiplier * 3}px` }}
              >
                📷
              </div>
              <h2 
                className="font-bold text-gray-900 mb-6"
                style={fontStyles.subheading}
              >
                Tomar Foto del Texto
              </h2>
              <p 
                className="text-gray-700 mb-8 leading-relaxed"
                style={fontStyles.body}
              >
                Usa la cámara para capturar el texto que quieres leer. 
                La aplicación procesará la imagen automáticamente.
              </p>
              
                  <div className="w-full max-w-md mx-auto">
                    <CameraInput
                      onImageProcessed={handleProcessImage}
                      onError={(error) => console.error('Error de cámara:', error)}
                      cameraButtonText="📷 Tomar Foto"
                      uploadButtonText="📁 Seleccionar Imagen"
                      enableCamera={true}
                    />
                  </div>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 rounded-3xl p-8">
              <h3 
                className="font-semibold text-blue-900 mb-4"
                style={{ fontSize: `${currentSize.multiplier * 1.2}px` }}
              >
                Instrucciones:
              </h3>
              <ul 
                className="text-blue-800 space-y-2 text-left max-w-md mx-auto"
                style={{ fontSize: `${currentSize.multiplier * 0.9}px`, lineHeight: `${currentSize.multiplier * 1.5}px` }}
              >
                <li>• Mantén la cámara estable</li>
                <li>• Asegúrate de que el texto esté bien iluminado</li>
                <li>• Enfoca bien el texto antes de tomar la foto</li>
                <li>• Evita sombras sobre el texto</li>
              </ul>
            </div>
          </div>
        </main>
        
        <HamburgerMenu
          isOpen={showHamburgerMenu}
          onClose={() => setShowHamburgerMenu(false)}
          currentFontSize={fontSize}
          onFontSizeChange={setFontSize}
        />
            </div>
    );
  }
  
  // Si hay imagen pero OCR no está listo, mostrar progreso
  if (image && ocr.status !== 'done') {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-4xl mx-auto px-6 py-6">
            <div className="flex justify-between items-center">
              <button
                onClick={handleReset}
                className="p-4 bg-gray-600 text-white rounded-2xl hover:bg-gray-700 transition-colors"
                style={{ fontSize: `${currentSize.multiplier * 0.9}px` }}
              >
                ← Volver
              </button>
              <h1 
                className="font-bold text-gray-900"
                style={{ fontSize: `${currentSize.multiplier * 1.5}px` }}
              >
                Procesando Imagen
              </h1>
              <div className="w-20" /> {/* Spacer */}
            </div>
          </div>
        </header>
        
        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-6 py-12">
          <div className="bg-white rounded-3xl p-12 shadow-lg text-center">
            <div 
              className="text-6xl mb-8"
              style={{ fontSize: `${currentSize.multiplier * 3}px` }}
            >
              ⚙️
            </div>
            <h2 
              className="font-bold text-gray-900 mb-6"
              style={{ fontSize: `${currentSize.multiplier * 1.8}px` }}
            >
              Procesando Texto
            </h2>
            <p 
              className="text-gray-700 mb-8"
              style={{ fontSize: `${currentSize.multiplier}px`, lineHeight: `${currentSize.multiplier * 1.6}px` }}
            >
              La aplicación está extrayendo el texto de la imagen. 
              Esto puede tomar unos segundos.
            </p>
            
            <div className="bg-gray-200 rounded-full h-4 mb-4">
              <div 
                className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                style={{ width: `${ocr.progress}%` }}
              />
            </div>
            <p 
              className="text-gray-600"
              style={{ fontSize: `${currentSize.multiplier * 0.9}px` }}
            >
              {ocr.progress}% completado
            </p>
          </div>
        </main>
      </div>
    );
  }
  
  // Si OCR está completo, mostrar el texto para leer
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <button
              onClick={handleReset}
              className="p-4 bg-gray-600 text-white rounded-2xl hover:bg-gray-700 transition-colors"
              style={{ fontSize: `${currentSize.multiplier * 0.9}px` }}
            >
              ← Nueva Foto
            </button>
            <h1 
              className="font-bold text-gray-900"
              style={{ fontSize: `${currentSize.multiplier * 1.5}px` }}
            >
              Texto Extraído
            </h1>
            <HamburgerButton 
              onClick={() => setShowHamburgerMenu(true)}
              currentFontSize={fontSize}
            />
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Texto Extraído */}
        <div className="bg-white rounded-3xl p-8 shadow-lg mb-8">
          <h2 
            className="font-bold text-gray-900 mb-6"
            style={fontStyles.subheading}
          >
            Texto Extraído
          </h2>
          <div 
            className="text-gray-700 leading-relaxed mb-6"
            style={fontStyles.body}
          >
            {ocr.advancedText || ocr.reconstructedText || ocr.correctedText || ocr.text || 'No se pudo extraer texto de la imagen.'}
          </div>
          
          {/* Controles de TTS */}
          <div className="border-t pt-6">
            <h3 
              className="font-semibold text-gray-900 mb-4"
              style={fontStyles.body}
            >
              🔊 Reproducir Texto
            </h3>
            <TtsControls
              onPlay={() => {
                const text = ocr.advancedText || ocr.reconstructedText || ocr.correctedText || ocr.text;
                if (text) {
                  playText(text);
                }
              }}
            />
          </div>
        </div>
        
        {/* Panel de Resumen */}
        <div className="bg-white rounded-3xl p-8 shadow-lg">
          <h2 
            className="font-bold text-gray-900 mb-6"
            style={fontStyles.subheading}
          >
            📝 Generar Resumen
          </h2>
          <SummaryPanel
            generateButtonText="Generar Resumen"
            regenerateButtonText="Regenerar Resumen"
            sentencesLabel="Número de oraciones"
            minSentences={1}
            maxSentences={5}
            defaultSentences={3}
            showStats={true}
            showCopyButton={true}
            onSummaryGenerated={(summary, sentenceCount) => {
              console.log('Resumen generado:', summary, 'Oraciones:', sentenceCount);
            }}
          />
        </div>
      </main>
      
      <HamburgerMenu
        isOpen={showHamburgerMenu}
        onClose={() => setShowHamburgerMenu(false)}
        currentFontSize={fontSize}
        onFontSizeChange={setFontSize}
      />
    </div>
  );
}