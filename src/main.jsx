import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Registra el Service Worker para funcionamiento offline
// (vite-plugin-pwa genera el archivo virtual 'virtual:pwa-register')
import { registerSW } from 'virtual:pwa-register'

registerSW({
  // Se actualiza automáticamente en segundo plano
  onRegisteredSW(swUrl, r) {
    console.log('Service Worker registrado:', swUrl)
  },
  onOfflineReady() {
    console.log('App lista para funcionar sin conexión ✅')
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
