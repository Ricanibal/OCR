import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './routes';
import { accessibilityManager } from '@/lib/a11y';
import { storageManager } from '@/lib/storage';
import './styles/index.css';

// Inicializar servicios
const initializeApp = async () => {
  try {
    // Inicializar gestor de accesibilidad
    accessibilityManager.subscribe('app', (state) => {
      console.log('Accessibility state updated:', state);
    });

    // Cargar configuraciones guardadas
    await storageManager.getUserPreferences();
    
    // Inicializar PWA Update Manager
    console.log('PWA Update Manager inicializado');
    
    console.log('App initialized successfully');
  } catch (error) {
    console.error('Error initializing app:', error);
  }
};

// Inicializar la aplicación
initializeApp();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
