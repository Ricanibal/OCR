// Componente de menú hamburguesa accesible para personas con discapacidad visual
import { useNavigate } from 'react-router-dom';
import { useFontSize, FontSizeKey } from '../lib/fontSize';

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  currentFontSize: FontSizeKey;
  onFontSizeChange: (size: FontSizeKey) => void;
}

export function HamburgerMenu({ isOpen, onClose }: HamburgerMenuProps) {
  const navigate = useNavigate();
  const { currentSize } = useFontSize();
  
  const menuItems = [
    {
      id: 'help',
      title: 'Ayuda',
      description: 'Cómo funciona la aplicación',
      icon: '❓',
      action: () => {
        navigate('/help');
        onClose();
      }
    },
    {
      id: 'settings',
      title: 'Configuración',
      description: 'Tamaño de letra y velocidad',
      icon: '⚙️',
      action: () => {
        navigate('/settings');
        onClose();
      }
    },
    {
      id: 'home',
      title: 'Inicio',
      description: 'Volver al inicio',
      icon: '🏠',
      action: () => {
        navigate('/');
        onClose();
      }
    }
  ];
  
  if (!isOpen) return null;
  
  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Menu */}
      <div 
        className="fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out"
        style={{ transform: isOpen ? 'translateX(0)' : 'translateX(100%)' }}
      >
        <div className="p-6 h-full flex flex-col">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <h2 
              className="font-bold text-gray-900"
              style={{ fontSize: `${currentSize.multiplier * 1.2}px` }}
            >
              Menú
            </h2>
            <button
              onClick={onClose}
              className="p-3 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
              aria-label="Cerrar menú"
            >
              <span style={{ fontSize: `${currentSize.multiplier * 0.8}px` }}>✕</span>
            </button>
          </div>
          
          {/* Menu Items */}
          <div className="flex-1 space-y-4">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={item.action}
                className="w-full p-6 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors text-left"
              >
                <div className="flex items-center space-x-4">
                  <span 
                    className="text-4xl"
                    style={{ fontSize: `${currentSize.multiplier * 1.2}px` }}
                  >
                    {item.icon}
                  </span>
                  <div>
                    <div 
                      className="font-semibold text-gray-900"
                      style={{ fontSize: `${currentSize.multiplier}px` }}
                    >
                      {item.title}
                    </div>
                    <div 
                      className="text-gray-600"
                      style={{ fontSize: `${currentSize.multiplier * 0.7}px` }}
                    >
                      {item.description}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
          
          {/* Footer */}
          <div className="pt-6 border-t border-gray-200">
            <div 
              className="text-center text-gray-500"
              style={{ fontSize: `${currentSize.multiplier * 0.6}px` }}
            >
              OCR-TTS Accesible 8
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Botón hamburguesa accesible
interface HamburgerButtonProps {
  onClick: () => void;
  currentFontSize: FontSizeKey;
}

export function HamburgerButton({ onClick }: HamburgerButtonProps) {
  const { currentSize } = useFontSize();
  
  return (
    <button
      onClick={onClick}
      className="p-4 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all"
      aria-label="Abrir menú"
    >
      <div className="space-y-2">
        <div 
          className="bg-gray-700 rounded-full"
          style={{ 
            width: `${currentSize.multiplier * 0.8}px`, 
            height: `${currentSize.multiplier * 0.15}px` 
          }}
        />
        <div 
          className="bg-gray-700 rounded-full"
          style={{ 
            width: `${currentSize.multiplier * 0.8}px`, 
            height: `${currentSize.multiplier * 0.15}px` 
          }}
        />
        <div 
          className="bg-gray-700 rounded-full"
          style={{ 
            width: `${currentSize.multiplier * 0.8}px`, 
            height: `${currentSize.multiplier * 0.15}px` 
          }}
        />
      </div>
    </button>
  );
}
