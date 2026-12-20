import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ClerkProvider } from '@clerk/react'
import './index.css'
import App from './App.jsx'
import { UserProvider } from './context/UserContext.jsx'

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

// Friendly message instead of a blank screen when the key is missing
function MissingKey() {
  return (
    <div className="mx-auto mt-24 max-w-lg rounded-xl border border-red-200 bg-white p-6 text-center shadow-sm">
      <h1 className="text-xl font-bold text-navy-900">Clerk key missing</h1>
      <p className="mt-2 text-sm text-slate-600">
        Copy <code>frontend/.env.example</code> to <code>frontend/.env</code>, set{' '}
        <code>VITE_CLERK_PUBLISHABLE_KEY</code>, then restart <code>npm run dev</code>.
      </p>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {publishableKey ? (
      <ClerkProvider publishableKey={publishableKey} afterSignOutUrl="/">
        <BrowserRouter>
          <UserProvider>
            <App />
          </UserProvider>
        </BrowserRouter>
      </ClerkProvider>
    ) : (
      <MissingKey />
    )}
  </StrictMode>,
)
