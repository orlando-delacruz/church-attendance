// src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AppThemeProvider } from './context/ThemeContext'
import { showError } from './lib/dialogs'
import { onNewData, startSync } from './lib/offline/sync'
import { rememberedUser } from './lib/session'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import './assets/fonts/font.css'

// Every failed save, edit or delete shows the same error popup.
const queryClient = new QueryClient({
  // Screens read the phone's own copy, so they work with or without internet.
  defaultOptions: {
    queries: { retry: false, networkMode: 'always' },
    mutations: { networkMode: 'always' },
  },
  mutationCache: new MutationCache({ onError: (error) => showError(error) }),
})

// A download brought changes: show them.
onNewData(() => queryClient.invalidateQueries())
startSync(() => Boolean(rememberedUser()))

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <AppThemeProvider>
        <App />
      </AppThemeProvider>
    </QueryClientProvider>
    </ErrorBoundary>
  </React.StrictMode>
)

// The app did open, so a later problem may be repaired again.
sessionStorage.removeItem('repaired')

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
  })
}