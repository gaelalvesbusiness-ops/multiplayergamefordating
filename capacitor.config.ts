import type { CapacitorConfig } from '@capacitor/cli'

/**
 * The Android and iPhone apps. Both load the same web app that `npm run build`
 * puts in `dist`, from inside the app, so they don't need a server of their own.
 * See docs/native-apps.md.
 */
const config: CapacitorConfig = {
  // Provisional. Changing it later makes a different app as far as the stores
  // and phones are concerned, and the link scheme in src/lib/appLink.ts, both
  // native projects and Supabase's redirect URLs have to change with it.
  appId: 'com.multiplayergamefordating.app',
  appName: 'Multiplayergame for dating',
  webDir: 'dist',
  // The app's dark ruby (velvet-900), so nothing flashes white while the app starts.
  backgroundColor: '#2a0616',
  android: {
    // Never load http content into the https app.
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      backgroundColor: '#2a0616',
      showSpinner: false,
      // The app hides it as soon as the first screen is drawn. This is a fallback.
      launchAutoHide: true,
      launchShowDuration: 3000,
    },
    NativePurchases: {
      // A purchase is finished in the store only after the shop's server has checked and
      // recorded it (src/lib/billing.ts), so none is lost if the app closes in between.
      autoFinishTransactions: false,
    },
    PushNotifications: {
      // A notification that arrives while the app is open still shows, as it would outside it.
      // Only builds made with VITE_PUSH_CONFIGURED=true ask for them (src/lib/push.ts).
      presentationOptions: ['sound', 'banner', 'list'],
    },
    SystemBars: {
      // Light icons on the dark background. Capacitor keeps the page clear of the bars
      // and the keyboard; the page's env(safe-area-inset-*) handles the rest.
      style: 'DARK',
      insetsHandling: 'native',
      initialViewportFitValueHint: 'cover',
    },
  },
}

export default config
