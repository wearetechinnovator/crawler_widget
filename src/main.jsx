import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'


const rootElement = window.__CHAT_WIDGET_ROOT__ || document.getElementById("root");

if (rootElement) {
  createRoot(rootElement).render(
    <App />
  )
}

