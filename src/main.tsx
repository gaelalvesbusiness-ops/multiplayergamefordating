import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { AuthProvider } from '@/components/auth/AuthProvider'
import { CardDesignSync } from '@/components/CardDesignSync'
import { LanguageSync } from '@/components/LanguageSync'
import { PushSync } from '@/components/PushSync'
import { startingLanguage } from '@/i18n/preference'
import { setLanguage } from '@/i18n/translate'
import { isNativeApp } from '@/lib/platform'
import { tolerateTranslators } from '@/lib/translators'
import { router } from '@/routes/router'
import { downloadScreens } from '@/routes/screens'
import '@/styles/index.css'

// Before anything is drawn, so a translated page can't make a screen fail.
tolerateTranslators()

const root = document.getElementById('root')

if (!root) {
  throw new Error('Missing #root element in index.html')
}

// The texts come first, so the first screen is drawn in the right language. A language picked on
// this device wins over the device's own.
// If they can't be fetched, the app still works, showing the names of its texts instead.
void setLanguage(startingLanguage())
  .catch((error: unknown) => console.error(error))
  .then(() =>
    createRoot(root).render(
      <StrictMode>
        <AuthProvider>
          <LanguageSync />
          <CardDesignSync />
          <PushSync />
          <RouterProvider router={router} />
        </AuthProvider>
      </StrictMode>,
    ),
  )

// Let the first screen finish before getting the others.
window.addEventListener('load', () => setTimeout(() => void downloadScreens(), 2000))

// Browsers never download this.
if (isNativeApp) {
  void import('@/native/setup').then(({ setUpNativeApp }) => setUpNativeApp(router))
}
