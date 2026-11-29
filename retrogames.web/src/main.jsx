import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AutenticacaoProvider } from './contexts/AutenticacaoProvider'
import { ToastProvider } from './contexts/ToastProvider'
import { ConfirmacaoProvider } from './contexts/ConfirmacaoProvider'
import App from './App.jsx'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './styles/tema.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <ConfirmacaoProvider>
          <AutenticacaoProvider>
            <App />
          </AutenticacaoProvider>
        </ConfirmacaoProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
