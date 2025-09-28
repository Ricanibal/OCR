import React from 'react';
import { useFontSize } from '../lib/fontSize';

interface SkipLinkProps {
  /** URL o ID del elemento al que saltar */
  href: string;
  /** Texto del enlace */
  children?: React.ReactNode;
  /** Clase CSS adicional */
  className?: string;
}

/**
 * Componente SkipLink para accesibilidad
 * Permite a los usuarios de teclado saltar al contenido principal
 */
const SkipLink: React.FC<SkipLinkProps> = ({ 
  href, 
  children = 'Saltar al contenido principal',
  className = ''
}) => {
  const { currentSize } = useFontSize();
  
  // Estilos de fuente accesibles
  const fontStyles = {
    heading: { fontSize: `${Math.min(currentSize.multiplier * 1.5, 32)}px` },
    subheading: { fontSize: `${Math.min(currentSize.multiplier * 1.25, 24)}px` },
    body: { fontSize: `${currentSize.multiplier}px` },
    button: { fontSize: `${Math.min(currentSize.multiplier * 1.1, 20)}px` },
    small: { fontSize: `${Math.max(currentSize.multiplier * 0.8, 12)}px` },
    label: { fontSize: `${currentSize.multiplier}px` },
  };
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    
    const target = document.querySelector(href);
    if (target) {
      // Hacer el elemento focusable temporalmente
      const originalTabIndex = target.getAttribute('tabindex');
      target.setAttribute('tabindex', '-1');
      
      // Enfocar el elemento
      (target as HTMLElement).focus();
      
      // Scroll suave al elemento
      target.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
      
      // Restaurar tabindex original después de un momento
      setTimeout(() => {
        if (originalTabIndex !== null) {
          target.setAttribute('tabindex', originalTabIndex);
        } else {
          target.removeAttribute('tabindex');
        }
      }, 1000);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLAnchorElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick(e as any);
    }
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`
        skip-link
        sr-only focus:not-sr-only
        absolute top-0 left-0 z-50
        bg-blue-600 text-white
        px-4 py-2 rounded-br-md
        font-medium
        transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
        hover:bg-blue-700
        ${className}
      `.trim()}
      style={fontStyles.button}
      aria-label="Saltar al contenido principal"
    >
      {children}
    </a>
  );
};

export default SkipLink;
