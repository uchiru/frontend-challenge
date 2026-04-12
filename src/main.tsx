import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import logo from './assets/logo.svg'
import './index.css'
import App from './App.tsx'

const faviconLink = document.querySelector<HTMLLinkElement>("link[rel='icon']") ?? document.createElement('link')
faviconLink.rel = 'icon'
faviconLink.type = 'image/svg+xml'
faviconLink.href = logo

if (!faviconLink.parentNode) {
  document.head.appendChild(faviconLink)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
