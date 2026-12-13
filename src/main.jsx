import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initializeData } from './services/helpdeskStorage.js'
import './index.css'
import App from './App.jsx'

initializeData()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
