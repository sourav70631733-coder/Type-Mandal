import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register offline-first PWA service worker quietly
try {
  registerSW({ immediate: true });
} catch {
  // Safe fallback if service worker registration is unsupported in preview iframe
}

createRoot(document.getElementById('root')!).render(<App />);
