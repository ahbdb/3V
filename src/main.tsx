import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { logger } from '@/lib/logger'

// Let vite-plugin-pwa handle service worker registration
import { registerSW } from 'virtual:pwa-register'

registerSW({
  immediate: true,
  onRegisteredSW(swUrl) {
    logger.info('Service Worker (PWA) enregistré', { swUrl });
  },
  onRegisterError(error) {
    logger.error(
      "Erreur d'enregistrement du Service Worker (PWA)",
      {},
      error instanceof Error ? error : new Error(String(error))
    );
  },
});

createRoot(document.getElementById("root")!).render(<App />);
