# 📖 OCR-TTS App

Una aplicación web moderna de reconocimiento óptico de caracteres (OCR) con síntesis de voz (TTS) desarrollada con React, TypeScript y Vite. Diseñada específicamente para usuarios con discapacidades visuales con funcionalidades de accesibilidad avanzadas.

## 🚀 Características Principales

- **🔍 OCR Avanzado**: Reconocimiento de texto en imágenes usando Tesseract.js con carga diferida
- **🔊 Síntesis de Voz**: Conversión de texto a audio usando Web Speech API con múltiples voces
- **♿ Accesibilidad Completa**: Optimizada para usuarios con discapacidades visuales
- **📱 PWA**: Aplicación web progresiva con funcionalidad offline
- **⚡ Performance**: Bundle optimizado <200KB con code-splitting inteligente
- **🎨 Interfaz Moderna**: Diseño responsivo con Tailwind CSS y temas de alto contraste
- **💾 Persistencia**: Almacenamiento local de configuraciones e historial
- **🧪 Testing Completo**: Tests unitarios, E2E y de accesibilidad

## 🛠️ Tecnologías

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **OCR**: Tesseract.js
- **State Management**: Zustand
- **Routing**: React Router DOM
- **Database**: Dexie (IndexedDB)
- **Testing**: Vitest + Playwright
- **Linting**: ESLint + Prettier
- **PWA**: Vite PWA Plugin

## 📋 Requisitos Previos

### Sistema Operativo
- **Windows**: Windows 10/11 (PowerShell 5.1+)
- **macOS**: macOS 10.15+ (Catalina o superior)
- **Linux**: Ubuntu 18.04+ o distribución equivalente

### Software Requerido
- **Node.js**: 18.0.0 o superior
- **npm**: 9.0.0 o superior (incluido con Node.js)
- **Git**: 2.30.0 o superior

### Navegadores Soportados
- **Chrome**: 88+ (recomendado para mejor rendimiento OCR)
- **Firefox**: 85+ (soporte completo de Web Speech API)
- **Safari**: 14+ (limitaciones en TTS)
- **Edge**: 88+ (soporte completo)

### Verificar Instalación
```bash
# Verificar Node.js
node --version  # Debe ser >= 18.0.0

# Verificar npm
npm --version   # Debe ser >= 9.0.0

# Verificar Git
git --version   # Debe ser >= 2.30.0
```

## 🚀 Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd ocr-tts-app
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Iniciar el servidor de desarrollo**
   ```bash
   npm run dev
   ```

4. **Abrir en el navegador**
   ```
   http://localhost:5173
   ```

## 📜 Scripts Disponibles

### 🚀 Desarrollo
```bash
npm run dev          # Inicia servidor de desarrollo (http://localhost:5173)
npm run build        # Construye aplicación para producción
npm run preview      # Previsualiza build de producción
```

### 🏗️ Build PWA
```bash
# Build completo con análisis de bundle
npm run build:analyze    # Build + análisis de bundle
npm run bundle:analyze   # Solo análisis de bundle
npm run bundle:check     # Verificación de límite <200KB
npm run bundle:visualize # Visualización interactiva del bundle
```

### 🧪 Testing
```bash
# Tests unitarios
npm run test            # Ejecuta tests con Vitest
npm run test:ui         # Interfaz visual de tests
npm run test:coverage   # Tests con cobertura

# Tests E2E con Playwright
npm run test:e2e        # Tests end-to-end
npm run test:e2e:ui     # Interfaz visual de E2E
npm run test:e2e:headed # Tests con navegador visible

# Tests específicos
npm run test:a11y       # Tests de accesibilidad
npm run test:pwa        # Tests de PWA
npm run test:keyboard   # Tests de controles de teclado
```

### 🔧 Calidad de Código
```bash
npm run lint           # ESLint - verificar código
npm run lint:fix       # ESLint - corregir automáticamente
npm run typecheck      # TypeScript - verificar tipos
npm run format         # Prettier - formatear código
npm run format:check   # Prettier - verificar formato
```

### 🎭 Playwright
```bash
# Instalación de Playwright
npm run playwright:install      # Instalar navegadores
npm run playwright:install-deps # Instalar dependencias del sistema

# Ejecución de tests
npm run test:e2e                # Ejecutar todos los tests E2E
npm run test:e2e:ui             # Interfaz visual
npm run test:e2e:headed         # Con navegador visible
```

## 🏗️ Estructura del Proyecto

```
ocr-tts-app/
├── public/                 # Archivos estáticos
├── src/
│   ├── components/        # Componentes reutilizables
│   │   ├── Layout.tsx
│   │   └── Navigation.tsx
│   ├── hooks/            # Hooks personalizados
│   │   ├── useOCR.ts
│   │   └── useTTS.ts
│   ├── pages/            # Páginas de la aplicación
│   │   ├── Home.tsx
│   │   └── OCR.tsx
│   ├── store/            # Estado global (Zustand)
│   │   └── useAppStore.ts
│   ├── styles/           # Estilos globales
│   │   └── index.css
│   ├── test/             # Configuración de testing
│   │   └── setup.ts
│   ├── types/            # Definiciones de tipos TypeScript
│   │   └── index.ts
│   ├── utils/            # Utilidades y helpers
│   ├── App.tsx           # Componente principal
│   ├── main.tsx          # Punto de entrada
│   └── vite-env.d.ts     # Tipos de Vite
├── tests/                # Tests E2E
│   └── e2e/
├── .editorconfig         # Configuración del editor
├── .eslintrc.js          # Configuración ESLint
├── .prettierrc           # Configuración Prettier
├── playwright.config.ts  # Configuración Playwright
├── tailwind.config.js    # Configuración Tailwind
├── tsconfig.json         # Configuración TypeScript
├── vite.config.ts        # Configuración Vite
└── vitest.config.ts      # Configuración Vitest
```

## ♿ Accesibilidad

### 🎹 Atajos de Teclado
La aplicación incluye atajos de teclado globales para facilitar la navegación:

| Atajo | Función | Descripción |
|-------|---------|-------------|
| `Espacio` | Play/Pause | Reproducir o pausar síntesis de voz |
| `←` / `→` | Navegación | Párrafo anterior/siguiente |
| `↑` / `↓` | Velocidad | Aumentar/disminuir velocidad de voz |
| `S` | Cambiar vista | Alternar entre texto completo y resumen |
| `H` | Ayuda | Mostrar modal de ayuda con atajos |
| `Ctrl + Shift + T` | Tema | Alternar tema de alto contraste |
| `Ctrl + Shift + H` | Ayuda | Mostrar ayuda de accesibilidad |
| `Ctrl + Shift + R` | Reset | Restablecer configuraciones |

### 🏷️ Roles ARIA Implementados
La aplicación utiliza roles ARIA para mejorar la accesibilidad:

#### Navegación
- `role="navigation"` - Navegación principal
- `role="main"` - Contenido principal
- `role="complementary"` - Contenido complementario
- `role="banner"` - Encabezado de la aplicación

#### Controles Interactivos
- `role="button"` - Botones personalizados
- `role="tablist"` / `role="tab"` - Pestañas de navegación
- `role="slider"` - Controles deslizantes (velocidad, tono)
- `role="progressbar"` - Barras de progreso OCR
- `role="status"` - Estados de la aplicación

#### Formularios
- `role="combobox"` - Selectores de voz
- `role="textbox"` - Áreas de texto
- `aria-describedby` - Descripciones de controles
- `aria-labelledby` - Etiquetas de elementos

#### Estados y Alertas
- `role="alert"` - Alertas importantes
- `role="status"` - Estados informativos
- `aria-live="polite"` - Actualizaciones de progreso
- `aria-live="assertive"` - Alertas críticas

### 🎨 Temas de Accesibilidad
- **Tema por defecto**: Diseño estándar optimizado
- **Alto contraste**: Colores de alto contraste para mejor visibilidad
- **Escalado de fuente**: Control de tamaño de fuente (0.8x - 2.0x)
- **Modo oscuro**: Tema oscuro para reducir fatiga visual

### 🔊 Síntesis de Voz Avanzada
- **Múltiples voces**: Soporte para voces del sistema
- **Control granular**: Velocidad (0.5x - 2.0x), tono (0.5 - 2.0)
- **Navegación por párrafos**: Reproducción secuencial
- **Indicadores de estado**: Feedback visual y auditivo

### 📱 Compatibilidad con Lectores de Pantalla
- **NVDA** (Windows): Soporte completo
- **JAWS** (Windows): Compatible
- **VoiceOver** (macOS/iOS): Optimizado
- **TalkBack** (Android): Funcional

## 🎯 Funcionalidades

### 🔍 Reconocimiento OCR
- **Múltiples formatos**: PNG, JPEG, WebP, GIF
- **Procesamiento local**: Sin envío a servidores externos
- **Idiomas soportados**: Español (principal), inglés, francés
- **Preprocesamiento**: Optimización automática de imágenes
- **Niveles de confianza**: Indicadores de precisión del OCR

### 🔊 Síntesis de Voz
- **Web Speech API**: Tecnología nativa del navegador
- **Múltiples voces**: Voces del sistema operativo
- **Controles avanzados**: Velocidad, tono, volumen
- **Navegación inteligente**: Por párrafos y oraciones
- **Persistencia**: Configuraciones guardadas localmente

### 📊 Resumen Automático
- **Algoritmo extractivo**: Selección de oraciones más relevantes
- **TF-IDF**: Análisis de frecuencia de términos
- **Configuración flexible**: Número de oraciones ajustable
- **Idioma español**: Optimizado para texto en español

### 💾 Gestión de Estado
- **Zustand**: Estado global ligero y eficiente
- **Persistencia**: Configuraciones y historial en localStorage
- **Sincronización**: Estado consistente entre componentes
- **Historial**: Registro de procesamientos anteriores

## 🔊 Limitaciones de Voces por Navegador

### 🌐 Soporte de Web Speech API

| Navegador | Soporte TTS | Voces Disponibles | Limitaciones |
|-----------|-------------|-------------------|--------------|
| **Chrome** | ✅ Completo | Todas las voces del sistema | Ninguna |
| **Firefox** | ✅ Completo | Voces del sistema | Requiere activación manual |
| **Safari** | ⚠️ Limitado | Solo voces macOS | Sin control de velocidad/tono |
| **Edge** | ✅ Completo | Todas las voces del sistema | Ninguna |

### 🎭 Voces por Sistema Operativo

#### Windows
- **Microsoft David** (masculina, inglés)
- **Microsoft Zira** (femenina, inglés)
- **Microsoft Hazel** (femenina, inglés UK)
- **Microsoft Susan** (femenina, inglés)
- **Microsoft Mark** (masculina, inglés)
- **Voces adicionales**: Disponibles en Microsoft Store

#### macOS
- **Alex** (masculina, inglés)
- **Samantha** (femenina, inglés)
- **Victoria** (femenina, inglés UK)
- **Daniel** (masculina, inglés UK)
- **Karen** (femenina, inglés AU)
- **Voces adicionales**: Descargables desde Preferencias del Sistema

#### Linux
- **eSpeak**: Motor de síntesis básico
- **Festival**: Motor de síntesis avanzado
- **Pico TTS**: Motor ligero
- **Instalación**: `sudo apt install espeak-ng festival`

### 🔄 Fallbacks Implementados

#### 1. Detección de Soporte
```javascript
// Verificar soporte de Web Speech API
if ('speechSynthesis' in window) {
  // Usar síntesis de voz nativa
} else {
  // Fallback a mensaje de error
  showError('Tu navegador no soporta síntesis de voz');
}
```

#### 2. Fallback de Voces
```javascript
// Si no hay voces disponibles, usar voz por defecto
const voices = speechSynthesis.getVoices();
if (voices.length === 0) {
  // Esperar a que se carguen las voces
  speechSynthesis.addEventListener('voiceschanged', () => {
    const availableVoices = speechSynthesis.getVoices();
    if (availableVoices.length > 0) {
      setDefaultVoice(availableVoices[0]);
    }
  });
}
```

#### 3. Fallback de Controles
```javascript
// Safari no soporta control de velocidad/tono
if (isSafari) {
  // Ocultar controles de velocidad y tono
  hideSpeedControls();
  hidePitchControls();
  // Usar valores por defecto
  setDefaultSpeed(1.0);
  setDefaultPitch(1.0);
}
```

#### 4. Fallback de Idioma
```javascript
// Si no hay voces en español, usar inglés
const spanishVoices = voices.filter(v => v.lang.startsWith('es'));
if (spanishVoices.length === 0) {
  const englishVoices = voices.filter(v => v.lang.startsWith('en'));
  if (englishVoices.length > 0) {
    setFallbackVoice(englishVoices[0]);
    showLanguageWarning('Usando voz en inglés como alternativa');
  }
}
```

### ⚠️ Limitaciones Conocidas

#### Safari (macOS/iOS)
- **Sin control de velocidad**: Solo velocidad por defecto
- **Sin control de tono**: Solo tono por defecto
- **Voces limitadas**: Solo voces del sistema macOS
- **Solución**: Usar Chrome o Firefox para funcionalidad completa

#### Firefox
- **Activación manual**: Requiere interacción del usuario
- **Voces limitadas**: Menos voces disponibles que Chrome
- **Solución**: Permitir activación manual en primera carga

#### Navegadores Móviles
- **iOS Safari**: Limitaciones similares a Safari desktop
- **Android Chrome**: Soporte completo
- **Solución**: Detectar dispositivo y ajustar interfaz

### 🛠️ Soluciones Implementadas

#### 1. Detección Inteligente
```javascript
// Detectar capacidades del navegador
const browserCapabilities = {
  supportsSpeedControl: !isSafari,
  supportsPitchControl: !isSafari,
  supportsVoiceSelection: true,
  requiresUserActivation: isFirefox
};
```

#### 2. Interfaz Adaptativa
```javascript
// Mostrar/ocultar controles según soporte
if (browserCapabilities.supportsSpeedControl) {
  showSpeedSlider();
} else {
  hideSpeedSlider();
  showSpeedWarning();
}
```

#### 3. Mensajes Informativos
```javascript
// Informar al usuario sobre limitaciones
if (isSafari) {
  showInfoMessage(
    'Safari tiene limitaciones en síntesis de voz. ' +
    'Para mejor experiencia, usa Chrome o Firefox.'
  );
}
```

#### 4. Configuración Persistente
```javascript
// Guardar preferencias del usuario
const userPreferences = {
  preferredVoice: selectedVoice?.name || 'default',
  fallbackUsed: hasUsedFallback,
  browserLimitations: browserCapabilities
};
localStorage.setItem('tts-preferences', JSON.stringify(userPreferences));
```

## 🧪 Testing

### 🧪 Tests Unitarios (Vitest)
```bash
npm run test            # Ejecutar todos los tests
npm run test:ui         # Interfaz visual de tests
npm run test:coverage   # Tests con cobertura de código
```

**Cobertura de Tests**:
- ✅ **Canvas Pipeline**: Funciones de procesamiento de imagen
- ✅ **Speech Module**: Funciones de síntesis de voz
- ✅ **Summarizer**: Algoritmos de resumen
- ✅ **Utils**: Funciones de utilidad
- ✅ **Store**: Estado global de Zustand

### 🎭 Tests E2E (Playwright)
```bash
# Instalación inicial
npm run playwright:install      # Instalar navegadores
npm run playwright:install-deps # Instalar dependencias del sistema

# Ejecución de tests
npm run test:e2e                # Todos los tests E2E
npm run test:e2e:ui             # Interfaz visual
npm run test:e2e:headed         # Con navegador visible

# Tests específicos
npm run test:a11y               # Tests de accesibilidad
npm run test:pwa                # Tests de PWA
npm run test:keyboard           # Tests de controles de teclado
```

**Tests E2E Incluidos**:
- ✅ **Flujo completo**: Subir imagen → OCR → TTS
- ✅ **Accesibilidad**: Navegación por teclado, lectores de pantalla
- ✅ **PWA**: Instalación, funcionamiento offline
- ✅ **Controles de teclado**: Atajos globales
- ✅ **Responsive**: Diferentes tamaños de pantalla

### 🔍 Tests de Accesibilidad
```bash
npm run test:a11y
```

**Verificaciones**:
- ✅ **WCAG 2.1 AA**: Cumplimiento de estándares
- ✅ **Navegación por teclado**: Todos los elementos accesibles
- ✅ **Lectores de pantalla**: Compatibilidad con NVDA, JAWS, VoiceOver
- ✅ **Contraste**: Colores de alto contraste
- ✅ **ARIA**: Roles y propiedades correctas

## 📱 PWA (Progressive Web App)

### 🚀 Instalación PWA
```bash
# Build para producción
npm run build

# Verificar PWA
npm run test:pwa
```

### ✨ Características PWA
- **📱 Instalable**: Se puede instalar como app nativa
- **🔄 Offline**: Funciona sin conexión a internet
- **⚡ Rápida**: Carga instantánea después de la primera visita
- **🔔 Notificaciones**: Actualizaciones automáticas
- **📊 Analytics**: Métricas de uso y rendimiento

### 🛠️ Configuración PWA
```javascript
// vite.config.ts
VitePWA({
  registerType: 'prompt',
  workbox: {
    globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
    runtimeCaching: [
      {
        urlPattern: /.*\.traineddata$/,
        handler: 'CacheFirst',
        options: {
          cacheName: 'tesseract-models-cache',
          expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 }
        }
      }
    ]
  }
})
```

### 📊 Métricas PWA
- **Lighthouse Score**: 95+ en todas las categorías
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **Time to Interactive**: < 3s

## 🔧 Configuración

### 🌍 Variables de Entorno
Crea un archivo `.env.local` para configuraciones locales:

```env
# Configuración de la aplicación
VITE_APP_TITLE=OCR-TTS App
VITE_APP_DESCRIPTION=Aplicación de OCR con síntesis de voz accesible
VITE_APP_VERSION=1.0.0

# Configuración de OCR
VITE_OCR_DEFAULT_LANGUAGE=spa
VITE_OCR_CONFIDENCE_THRESHOLD=0.7

# Configuración de TTS
VITE_TTS_DEFAULT_RATE=1.0
VITE_TTS_DEFAULT_PITCH=1.0
VITE_TTS_DEFAULT_VOLUME=1.0

# Configuración de PWA
VITE_PWA_NAME=OCR-TTS App
VITE_PWA_SHORT_NAME=OCR-TTS
VITE_PWA_THEME_COLOR=#3B82F6
VITE_PWA_BACKGROUND_COLOR=#FFFFFF
```

### 🔍 Configuración de OCR
- **Idiomas soportados**: `spa` (español), `eng` (inglés), `fra` (francés)
- **Umbral de confianza**: 0.7 (70%)
- **Preprocesamiento**: Automático (escala de grises, umbralización)
- **Tamaño máximo**: 2000x2000 píxeles

### 🔊 Configuración de TTS
- **Velocidad**: 0.5x - 2.0x (por defecto: 1.0x)
- **Tono**: 0.5 - 2.0 (por defecto: 1.0)
- **Volumen**: 0.0 - 1.0 (por defecto: 1.0)
- **Idiomas**: Según soporte del navegador
- **Persistencia**: Configuraciones guardadas en localStorage

## 🌐 Navegadores Soportados

### ✅ Soporte Completo
- **Chrome 88+**: Mejor rendimiento OCR y TTS completo
- **Firefox 85+**: Soporte completo con activación manual
- **Edge 88+**: Funcionalidad completa

### ⚠️ Soporte Limitado
- **Safari 14+**: Limitaciones en controles TTS
- **iOS Safari**: Limitaciones similares a Safari desktop
- **Navegadores antiguos**: No soportados

### 🔧 Recomendaciones
- **Desarrollo**: Chrome o Firefox
- **Producción**: Chrome (mejor rendimiento)
- **Accesibilidad**: Firefox (mejor soporte de lectores de pantalla)

## 📊 Performance y Métricas

### ⚡ Bundle Optimizado
- **Tamaño inicial**: < 200KB gzipped
- **Code-splitting**: Carga diferida de módulos pesados
- **Tree-shaking**: Eliminación de código no utilizado
- **Compresión**: Gzip y Brotli

### 🚀 Métricas de Rendimiento
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Time to Interactive**: < 3s
- **Cumulative Layout Shift**: < 0.1

### 📈 Análisis de Bundle
```bash
# Análisis completo
npm run build:analyze

# Verificación de límite
npm run bundle:check

# Visualización interactiva
npm run bundle:visualize
```

## 🛠️ Desarrollo

### 🚀 Inicio Rápido
```bash
# Clonar y configurar
git clone <repository-url>
cd ocr-tts-app
npm install

# Desarrollo
npm run dev

# Testing
npm run test
npm run test:e2e

# Build
npm run build
```

### 🔧 Herramientas de Desarrollo
- **ESLint**: Linting de código
- **Prettier**: Formateo automático
- **TypeScript**: Verificación de tipos
- **Vitest**: Testing unitario
- **Playwright**: Testing E2E
- **Bundle Analyzer**: Análisis de bundle

### 📝 Estándares de Código
- **TypeScript**: Tipado estricto
- **ESLint**: Reglas de código
- **Prettier**: Formato consistente
- **Conventional Commits**: Mensajes de commit
- **Semantic Versioning**: Versionado semántico

## 🤝 Contribuir

### 📋 Proceso de Contribución
1. **Fork** el proyecto
2. **Crear rama** para tu feature (`git checkout -b feature/AmazingFeature`)
3. **Commit** tus cambios (`git commit -m 'feat: add amazing feature'`)
4. **Push** a la rama (`git push origin feature/AmazingFeature`)
5. **Abrir** un Pull Request

### 🧪 Testing Requerido
- ✅ Tests unitarios pasando
- ✅ Tests E2E pasando
- ✅ Tests de accesibilidad pasando
- ✅ Bundle size < 200KB
- ✅ TypeScript sin errores

### 📝 Guías de Contribución
- **Código**: Seguir estándares ESLint/Prettier
- **Commits**: Usar Conventional Commits
- **Tests**: Añadir tests para nuevas funcionalidades
- **Accesibilidad**: Verificar WCAG 2.1 AA
- **Performance**: Mantener bundle < 200KB

## 📞 Soporte y Comunidad

### 🆘 Obtener Ayuda
1. **Documentación**: Revisar README y documentación
2. **Issues**: Buscar en issues existentes
3. **Discusiones**: Usar GitHub Discussions
4. **Nuevo Issue**: Crear issue si es necesario

### 🐛 Reportar Bugs
- **Título claro**: Descripción concisa del problema
- **Pasos**: Instrucciones para reproducir
- **Entorno**: Navegador, OS, versión
- **Logs**: Errores de consola si aplica

### 💡 Sugerir Mejoras
- **Feature Request**: Usar template de feature request
- **Descripción**: Explicar la funcionalidad deseada
- **Caso de uso**: Cómo ayudaría a los usuarios
- **Alternativas**: Otras soluciones consideradas

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

## 🎉 Agradecimientos

### 🛠️ Tecnologías
- **[Tesseract.js](https://tesseract.projectnaptha.com/)** - Motor OCR
- **[Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)** - Síntesis de voz
- **[Tailwind CSS](https://tailwindcss.com/)** - Framework CSS
- **[Vite](https://vitejs.dev/)** - Build tool
- **[React](https://reactjs.org/)** - Framework frontend
- **[Zustand](https://zustand-demo.pmnd.rs/)** - Estado global
- **[Playwright](https://playwright.dev/)** - Testing E2E

### 👥 Comunidad
- **Contribuidores**: Gracias a todos los que han contribuido
- **Usuarios**: Feedback valioso de la comunidad
- **Mantenedores**: Esfuerzo continuo en el proyecto

### ♿ Accesibilidad
- **WCAG**: Estándares de accesibilidad web
- **Lectores de pantalla**: Compatibilidad con NVDA, JAWS, VoiceOver
- **Comunidad de discapacidad**: Feedback y testing

---

**Desarrollado con ❤️ para la comunidad de usuarios con discapacidades visuales**

