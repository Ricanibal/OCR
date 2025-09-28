// Sistema de tamaños de fuente accesibles para personas con discapacidad visual
import React from 'react';

export interface FontSizeConfig {
  base: number;
  scale: number;
  multiplier: number;
}

export const FONT_SIZES = {
  small: { base: 16, scale: 0.8, multiplier: 14 }, // 14px - Pequeño pero legible
  normal: { base: 16, scale: 1.0, multiplier: 16 }, // 16px - Normal estándar
  large: { base: 16, scale: 1.25, multiplier: 20 }, // 20px - Grande pero manejable
  xlarge: { base: 16, scale: 1.5, multiplier: 24 }, // 24px - Muy grande pero funcional
  xxlarge: { base: 16, scale: 2.0, multiplier: 32 }, // 32px - Extra grande para casos especiales
} as const;

export type FontSizeKey = keyof typeof FONT_SIZES;

export function useFontSize() {
  // Cargar configuración guardada o usar 'normal' por defecto
  const [fontSize, setFontSize] = React.useState<FontSizeKey>(() => {
    try {
      const saved = localStorage.getItem('fontSize');
      if (saved && saved in FONT_SIZES) {
        return saved as FontSizeKey;
      }
    } catch (error) {
      console.warn('Error cargando configuración de fuente:', error);
    }
    return 'normal';
  });
  
  const currentSize = FONT_SIZES[fontSize];
  
  // Función para cambiar el tamaño y guardarlo
  const updateFontSize = React.useCallback((newSize: FontSizeKey) => {
    setFontSize(newSize);
    try {
      localStorage.setItem('fontSize', newSize);
      console.log('Tamaño de fuente guardado:', newSize);
    } catch (error) {
      console.error('Error guardando configuración de fuente:', error);
    }
  }, []);
  
  return {
    fontSize,
    setFontSize: updateFontSize,
    currentSize,
  };
}

export function useFontStyles(size: FontSizeKey) {
  const baseSize = FONT_SIZES[size].multiplier;
  
  return {
    heading: { fontSize: `${Math.min(baseSize * 1.5, 32)}px` }, // Máximo 32px para títulos
    subheading: { fontSize: `${Math.min(baseSize * 1.25, 24)}px` }, // Máximo 24px para subtítulos
    body: { fontSize: `${baseSize}px` },
    button: { fontSize: `${Math.min(baseSize * 1.1, 20)}px` }, // Máximo 20px para botones
    small: { fontSize: `${Math.max(baseSize * 0.8, 12)}px` }, // Mínimo 12px para texto pequeño
    lineHeight: `${baseSize * 1.4}px`, // Interlineado más compacto
  };
}
