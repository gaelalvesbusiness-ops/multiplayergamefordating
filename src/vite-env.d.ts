/// <reference types="vite/client" />

interface ViteTypeOptions {
  strictImportMetaEnv: unknown
}

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
  /** The web app's address, used for links the Android and iOS apps share. */
  readonly VITE_PUBLIC_APP_URL?: string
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
