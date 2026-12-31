import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/anek-latin/wdth.css'
import '@fontsource/shrikhand/latin-400.css'
import './index.css'
import { AuthProvider } from './lib/auth'
import router from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>,
)
