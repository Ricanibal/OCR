import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Home } from '@/pages/Home';
import ReaderPage from '@/pages/Reader';
import SettingsPage from '@/pages/Settings';
import HelpPage from '@/pages/Help';
import { FontSizeProvider } from '@/contexts/FontSizeContext';

// Componente de layout principal con orden de foco lógico
const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Aplicar orden de foco lógico usando CSS
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      /* Orden de foco lógico */
      .focus-order {
        tab-index: 1;
      }
      
      /* Skip links siempre primero */
      .skip-link {
        tab-index: 0;
      }
      
      /* Header navigation */
      .header-nav {
        tab-index: 2;
      }
      
      /* Main content */
      .main-content {
        tab-index: 3;
      }
      
      /* Footer */
      .footer {
        tab-index: 4;
      }
      
      /* Focus visible para mejor accesibilidad */
      *:focus-visible {
        outline: 2px solid #3b82f6;
        outline-offset: 2px;
      }
      
      /* Estilos de alto contraste */
      .high-contrast {
        --bg-primary: #000000;
        --bg-secondary: #ffffff;
        --text-primary: #ffffff;
        --text-secondary: #000000;
        --border-color: #ffffff;
      }
      
      .high-contrast * {
        background-color: var(--bg-primary) !important;
        color: var(--text-primary) !important;
        border-color: var(--border-color) !important;
      }
      
      .high-contrast .bg-white {
        background-color: var(--bg-secondary) !important;
        color: var(--text-secondary) !important;
      }
      
      .high-contrast .text-gray-900 {
        color: var(--text-secondary) !important;
      }
      
      .high-contrast .text-gray-600 {
        color: var(--text-secondary) !important;
      }
      
      .high-contrast .border-gray-200 {
        border-color: var(--border-color) !important;
      }
      
      /* Escala de fuente personalizable */
      :root {
        --font-scale: 1.0;
      }
      
      .font-scalable {
        font-size: calc(1rem * var(--font-scale));
      }
      
      .font-scalable h1 {
        font-size: calc(2.25rem * var(--font-scale));
      }
      
      .font-scalable h2 {
        font-size: calc(1.875rem * var(--font-scale));
      }
      
      .font-scalable h3 {
        font-size: calc(1.5rem * var(--font-scale));
      }
      
      .font-scalable h4 {
        font-size: calc(1.25rem * var(--font-scale));
      }
      
      .font-scalable p {
        font-size: calc(1rem * var(--font-scale));
      }
      
      .font-scalable .text-sm {
        font-size: calc(0.875rem * var(--font-scale));
      }
      
      .font-scalable .text-xs {
        font-size: calc(0.75rem * var(--font-scale));
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="app-layout font-scalable">
      {children}
    </div>
  );
};

// Componente de error boundary
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error en la aplicación:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="max-w-md mx-auto text-center p-6">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Error en la aplicación
            </h1>
            <p className="text-gray-600 mb-6">
              Ha ocurrido un error inesperado. Por favor, recarga la página.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="btn btn-primary"
            >
              🔄 Recargar página
            </button>
            {this.state.error && (
              <details className="mt-6 text-left">
                <summary className="cursor-pointer text-sm text-gray-500">
                  Ver detalles del error
                </summary>
                <pre className="mt-2 text-xs text-gray-400 bg-gray-100 p-2 rounded overflow-auto">
                  {this.state.error.stack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Componente principal de la aplicación
const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <FontSizeProvider>
        <Router>
          <AppLayout>
            <Routes>
              {/* Ruta principal */}
              <Route path="/" element={<Home />} />
              
              {/* Ruta del lector */}
              <Route path="/reader" element={<ReaderPage />} />
              
              {/* Ruta de configuración */}
              <Route path="/settings" element={<SettingsPage />} />
              
              {/* Ruta de ayuda */}
              <Route path="/help" element={<HelpPage />} />
              
              {/* Redirección para rutas no encontradas */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppLayout>
        </Router>
      </FontSizeProvider>
    </ErrorBoundary>
  );
};

export default App;