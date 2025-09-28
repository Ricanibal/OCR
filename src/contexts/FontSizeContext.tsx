// Contexto global para el tamaño de fuente accesible
import { createContext, useContext, useState, ReactNode } from 'react';
import { FontSizeKey, FONT_SIZES } from '../lib/fontSize';

interface FontSizeContextType {
  fontSize: FontSizeKey;
  setFontSize: (size: FontSizeKey) => void;
  currentSize: typeof FONT_SIZES[FontSizeKey];
}

const FontSizeContext = createContext<FontSizeContextType | undefined>(undefined);

interface FontSizeProviderProps {
  children: ReactNode;
}

export function FontSizeProvider({ children }: FontSizeProviderProps) {
  const [fontSize, setFontSize] = useState<FontSizeKey>('normal');
  const currentSize = FONT_SIZES[fontSize];
  
  return (
    <FontSizeContext.Provider value={{ fontSize, setFontSize, currentSize }}>
      {children}
    </FontSizeContext.Provider>
  );
}

export function useFontSizeContext() {
  const context = useContext(FontSizeContext);
  if (context === undefined) {
    throw new Error('useFontSizeContext must be used within a FontSizeProvider');
  }
  return context;
}
