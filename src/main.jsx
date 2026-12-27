// src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AppThemeProvider } from './context/ThemeContext'
import { showError } from './lib/dialogs'
import App from './App'
import './assets/fonts/font.css'

// Every failed save, edit or delete shows the same error popup.
const queryClient = new QueryClient({
  // With no internet, show "Could not load" soon instead of waiting on a spinner.
  defaultOptions: { queries: { retry: 1, networkMode: 'always' } },
  mutationCache: new MutationCache({ onError: (error) => showError(error) }),
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AppThemeProvider>
        <App />
      </AppThemeProvider>
    </QueryClientProvider>
  </React.StrictMode>
)

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
  })
}