import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google'
import './index.css'
import { AuthProvider } from './context/AuthContext.tsx'
import { router } from './router.tsx'
import { RouterProvider } from 'react-router-dom'
import './i18n';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js');
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <React.Suspense fallback="Loading translations...">
      <AuthProvider>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>

          <RouterProvider router={router} />

        </GoogleOAuthProvider>
      </AuthProvider>
    </React.Suspense>
  </StrictMode>,
)
