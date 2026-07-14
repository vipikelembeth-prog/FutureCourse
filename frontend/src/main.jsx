import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { Toaster } from 'react-hot-toast'
import './i18n'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          borderRadius: '10px',
          padding: '14px 18px',
          fontSize: '14px',
          fontWeight: 500,
          boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
          maxWidth: '360px',
        },
        success: {
          style: { background: '#f0fdf4', color: '#166534', border: '1px solid #86efac' },
          iconTheme: { primary: '#22c55e', secondary: '#f0fdf4' },
        },
        error: {
          style: { background: '#fef2f2', color: '#991b1b', border: '1px solid #fca5a5' },
          iconTheme: { primary: '#ef4444', secondary: '#fef2f2' },
        },
      }}
    />
  </React.StrictMode>
)
