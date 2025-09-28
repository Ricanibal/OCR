/**
 * Gestor de accesibilidad para la aplicación
 * Maneja temas, escalado de fuentes y otras configuraciones de accesibilidad
 */

export interface AccessibilityState {
  theme: 'default' | 'high-contrast';
  fontScale: number;
  reducedMotion: boolean;
  highContrast: boolean;
  focusVisible: boolean;
}

export interface AccessibilitySubscriber {
  id: string;
  callback: (state: AccessibilityState) => void;
}

class AccessibilityManager {
  private state: AccessibilityState = {
    theme: 'default',
    fontScale: 1.0,
    reducedMotion: false,
    highContrast: false,
    focusVisible: true,
  };

  private subscribers: AccessibilitySubscriber[] = [];

  constructor() {
    this.initializeFromStorage();
    this.setupEventListeners();
  }

  /**
   * Inicializar desde el almacenamiento local
   */
  private async initializeFromStorage(): Promise<void> {
    try {
      const stored = localStorage.getItem('a11y-settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        this.state = { ...this.state, ...parsed };
        this.applyState();
      }
    } catch (error) {
      console.warn('Error loading accessibility settings:', error);
    }
  }

  /**
   * Configurar event listeners
   */
  private setupEventListeners(): void {
    // Detectar preferencias del sistema
    if (window.matchMedia) {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      const prefersHighContrast = window.matchMedia('(prefers-contrast: high)');

      this.state.reducedMotion = prefersReducedMotion.matches;
      this.state.highContrast = prefersHighContrast.matches;

      // Escuchar cambios en las preferencias del sistema
      prefersReducedMotion.addEventListener('change', (e) => {
        this.state.reducedMotion = e.matches;
        this.notifySubscribers();
      });

      prefersHighContrast.addEventListener('change', (e) => {
        this.state.highContrast = e.matches;
        this.notifySubscribers();
      });
    }

    // Detectar teclas de accesibilidad
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        this.state.focusVisible = true;
        document.body.classList.add('focus-visible');
      }
    });

    document.addEventListener('mousedown', () => {
      this.state.focusVisible = false;
      document.body.classList.remove('focus-visible');
    });
  }

  /**
   * Aplicar el estado actual al DOM
   */
  private applyState(): void {
    const root = document.documentElement;
    
    // Aplicar tema
    root.setAttribute('data-theme', this.state.theme);
    
    // Aplicar escalado de fuente
    root.style.setProperty('--font-scale', this.state.fontScale.toString());
    
    // Aplicar movimiento reducido
    if (this.state.reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }
    
    // Aplicar alto contraste
    if (this.state.highContrast || this.state.theme === 'high-contrast') {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
  }

  /**
   * Guardar configuración en el almacenamiento local
   */
  private async saveToStorage(): Promise<void> {
    try {
      localStorage.setItem('a11y-settings', JSON.stringify(this.state));
    } catch (error) {
      console.warn('Error saving accessibility settings:', error);
    }
  }

  /**
   * Notificar a todos los suscriptores
   */
  private notifySubscribers(): void {
    this.subscribers.forEach(subscriber => {
      try {
        subscriber.callback(this.state);
      } catch (error) {
        console.error(`Error notifying subscriber ${subscriber.id}:`, error);
      }
    });
  }

  /**
   * Obtener el estado actual
   */
  getState(): AccessibilityState {
    return { ...this.state };
  }

  /**
   * Establecer tema
   */
  setTheme(theme: 'default' | 'high-contrast'): void {
    this.state.theme = theme;
    this.applyState();
    this.saveToStorage();
    this.notifySubscribers();
  }

  /**
   * Establecer escalado de fuente
   */
  setFontScale(scale: number): void {
    this.state.fontScale = Math.max(0.5, Math.min(2.0, scale));
    this.applyState();
    this.saveToStorage();
    this.notifySubscribers();
  }

  /**
   * Suscribirse a cambios de estado
   */
  subscribe(id: string, callback: (state: AccessibilityState) => void): () => void {
    const subscriber: AccessibilitySubscriber = { id, callback };
    this.subscribers.push(subscriber);

    // Devolver función de desuscripción
    return () => {
      const index = this.subscribers.findIndex(s => s.id === id);
      if (index !== -1) {
        this.subscribers.splice(index, 1);
      }
    };
  }

  /**
   * Verificar si una característica está habilitada
   */
  isEnabled(feature: keyof AccessibilityState): boolean {
    return this.state[feature] as boolean;
  }

  /**
   * Obtener valor de una configuración
   */
  getValue<K extends keyof AccessibilityState>(key: K): AccessibilityState[K] {
    return this.state[key];
  }

  /**
   * Resetear a configuración por defecto
   */
  reset(): void {
    this.state = {
      theme: 'default',
      fontScale: 1.0,
      reducedMotion: false,
      highContrast: false,
      focusVisible: true,
    };
    this.applyState();
    this.saveToStorage();
    this.notifySubscribers();
  }
}

// Crear instancia singleton
export const accessibilityManager = new AccessibilityManager();

