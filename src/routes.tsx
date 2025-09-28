import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Home } from '@/pages/Home';
import ReaderPage from '@/pages/Reader';
import SettingsPage from '@/pages/Settings';
import HelpPage from '@/pages/Help';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />
  },
  {
    path: '/reader',
    element: <ReaderPage />
  },
  {
    path: '/settings',
    element: <SettingsPage />
  },
  {
    path: '/help',
    element: <HelpPage />
  },
  {
    path: '/ocr',
    element: <Navigate to="/reader" replace />
  },
  {
    path: '*',
    element: <Navigate to="/" replace />
  }
]);

