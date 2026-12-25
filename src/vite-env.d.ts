/// <reference types="vite/client" />

interface ViteTypeOptions {
  strictImportMetaEnv: unknown
}

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
  /** The web app's address, used for links the Android and iOS apps share. */
  readonly VITE_PUBLIC_APP_URL?: string
  /**
   * true only in Android and iOS builds that can receive notifications: with the Firebase
   * project's google-services.json in android/app, and the Push Notifications capability in Xcode
   * (src/lib/push.ts). Anything else, and the app never asks for them.
   */
  readonly VITE_PUSH_CONFIGURED?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/**
 * Whether this build has the camera check screen: the development server and the camera test
 * build only (src/lib/nativeBuild.ts). vite.config.ts compiles it in, so other builds leave the
 * screen out entirely.
 */
declare const __CAMERA_CHECK__: boolean

/**
 * Whether this build buys from the shop's test store, with no money, instead of Google Play or
 * the App Store (hasTestPurchases in src/lib/nativeBuild.ts). Never in the store build.
 */
declare const __TEST_PURCHASES__: boolean
