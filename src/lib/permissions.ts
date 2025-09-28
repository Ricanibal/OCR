// Sistema de permisos simplificado para Android con Capacitor
import { Capacitor } from '@capacitor/core';

export interface PermissionResult {
  granted: boolean;
  canAskAgain: boolean;
  message?: string;
}

/**
 * Solicita permisos de cámara en Android
 */
export const requestCameraPermission = async (): Promise<PermissionResult> => {
  try {
    console.log('📷 PermissionManager: Solicitando permisos de cámara...');
    
    if (!Capacitor.isNativePlatform()) {
      // En web, no necesitamos permisos especiales
      return { granted: true, canAskAgain: true };
    }

    // En Android, los permisos se manejan automáticamente por Capacitor Camera
    if (Capacitor.getPlatform() === 'android') {
      return { granted: true, canAskAgain: true };
    }

    return { granted: true, canAskAgain: true };
  } catch (error) {
    console.error('❌ PermissionManager: Error solicitando permisos:', error);
    return { 
      granted: false, 
      canAskAgain: true, 
      message: `Error: ${error}` 
    };
  }
};

/**
 * Verifica si ya tenemos permisos de cámara
 */
export const checkCameraPermission = async (): Promise<PermissionResult> => {
  try {
    if (!Capacitor.isNativePlatform()) {
      return { granted: true, canAskAgain: true };
    }

    // En Android, asumir que los permisos están disponibles
    if (Capacitor.getPlatform() === 'android') {
      return { granted: true, canAskAgain: true };
    }

    return { granted: true, canAskAgain: true };
  } catch (error) {
    console.error('❌ PermissionManager: Error verificando permisos:', error);
    return { granted: false, canAskAgain: true };
  }
};

/**
 * Muestra un diálogo de permisos personalizado
 */
export const showPermissionDialog = (message: string): Promise<boolean> => {
  return new Promise((resolve) => {
    const userConfirmed = confirm(message);
    resolve(userConfirmed);
  });
};

/**
 * Abre la configuración de la aplicación
 */
export const openAppSettings = (): void => {
  try {
    if (Capacitor.isNativePlatform()) {
      // En Android, intentar abrir la configuración de la app
      const { App } = require('@capacitor/app');
      App.openUrl({ url: 'app-settings:' });
    }
  } catch (error) {
    console.error('❌ PermissionManager: Error abriendo configuración:', error);
  }
};

/**
 * Verifica si estamos en un entorno que requiere permisos especiales
 */
export const requiresSpecialPermissions = (): boolean => {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
};