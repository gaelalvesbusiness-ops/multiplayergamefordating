import { existsSync, readFileSync } from 'node:fs'
import { normalize, resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { parseEnv } from 'node:util'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import {
  hasCameraCheck,
  hasTestPurchases,
  NATIVE_TEST_BUILD_MODE,
  replacedInBuild,
  showsDrafts,
} from './src/lib/nativeBuild.ts'
import { localHeaders, pageHeaders } from './src/lib/securityHeaders.ts'
import { isSecretSupabaseKey } from './src/lib/supabaseKey.ts'

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, import.meta.dirname, 'VITE_')
  stopIfSecretKeyIsPublic(env)
  if (command === 'build') warnIfNotConfigured(env)
  if (mode === NATIVE_TEST_BUILD_MODE) stopIfTestBuildUsesProductionProject(env)
  // Drafts awaiting the client's review: see src/lib/nativeBuild.ts.
  const replaced = replacedInBuild(mode, showsDrafts(mode, command, process.env))
  // The deployed site's headers, with the camera allowed on the app's own pages: see
  // src/lib/securityHeaders.ts. Only for these two servers, which run on this computer.
  const headers = localHeaders(
    pageHeaders(readFileSync(resolve(import.meta.dirname, 'public/_headers'), 'utf8')),
  )

  return {
    plugins: [
      react(),
      tailwindcss(),
      contentSecurityPolicy(env.VITE_SUPABASE_URL),
      ...(replaced ? [leaveOutOfNativeBuilds(mode, replaced)] : []),
    ],
    define: {
      // The camera check screen, in the development server and the camera test build only.
      __CAMERA_CHECK__: JSON.stringify(hasCameraCheck(mode, command)),
      // The shop's test store, with no money: never in the store build (src/lib/nativeBuild.ts).
      __TEST_PURCHASES__: JSON.stringify(hasTestPurchases(mode, command, process.env)),
    },
    server: { headers },
    preview: { headers },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          // These rarely change, so players can keep their copies when the app is updated.
          codeSplitting: {
            groups: [
              { name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/ },
              {
                name: 'react',
                test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
              },
            ],
          },
        },
      },
    },
  }
})

/** VITE_ variables ship to every visitor, so fail before a secret key can be built in. */
function stopIfSecretKeyIsPublic(env: Record<string, string>) {
  for (const [name, value] of Object.entries(env)) {
    if (isSecretSupabaseKey(value)) {
      throw new Error(
        `${name} contains a secret Supabase key, which would be visible to everyone. Use the publishable key, and replace the secret one in the Supabase dashboard if it was ever shared.`,
      )
    }
  }
}

/**
 * The camera test build is for testing on phones against the test project. It must never talk to
 * the project in .env.local, the one the real app uses: give it its own address and key in
 * .env.native-test.local (or, at Codemagic, its own environment group).
 */
function stopIfTestBuildUsesProductionProject(env: Record<string, string>) {
  const url = env.VITE_SUPABASE_URL?.trim()
  if (!url) {
    throw new Error(
      'The camera test build needs the test project: set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.native-test.local.',
    )
  }
  const productionFile = resolve(import.meta.dirname, '.env.local')
  const production = existsSync(productionFile)
    ? parseEnv(readFileSync(productionFile, 'utf8')).VITE_SUPABASE_URL?.trim()
    : undefined
  if (production && production === url) {
    throw new Error(
      'The camera test build would use the same Supabase project as .env.local. Set the test project in .env.native-test.local.',
    )
  }
}

/** Without these, the app builds but every visitor sees a message that it isn't available. */
function warnIfNotConfigured(env: Record<string, string>) {
  for (const name of ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY']) {
    if (!env[name]?.trim()) {
      console.warn(`\n${name} isn't set. Set it, then build again, or the app won't work.`)
    }
  }
}

/**
 * For the Android and iOS apps (`npm run build:native`, and the camera test build): what an app
 * must not contain, such as Modo Casal's restricted packs, and in the store build the view-once
 * photos, is replaced by a stand-in, so none of it is in the build. In every build that doesn't
 * show drafts, the website's included, the drafts awaiting the client's review are replaced too.
 * See src/lib/nativeBuild.ts.
 */
function leaveOutOfNativeBuilds(mode: string, files: Readonly<Record<string, string>>): Plugin {
  const root = import.meta.dirname
  const replaced = new Map(
    Object.entries(files).map(([file, stub]) => [resolve(root, file), resolve(root, stub)]),
  )

  return {
    name: 'leave-out-of-native-builds',
    enforce: 'pre',
    apply: 'build',
    buildStart() {
      this.info(`Build (${mode}): leaving out ${Object.keys(files).join(', ')}`)
    },
    async resolveId(source, importer, options) {
      const found = await this.resolve(source, importer, { ...options, skipSelf: true })
      return (found && replaced.get(normalize(found.id))) ?? null
    },
  }
}

/**
 * Has browsers run only the app's own code, and let it talk only to Supabase. If
 * someone ever found a way to slip code into a page, this would stop it.
 *
 * Builds only, because the development server relies on inline scripts.
 */
function contentSecurityPolicy(supabaseUrl = ''): Plugin {
  const supabase = URL.canParse(supabaseUrl) ? new URL(supabaseUrl).origin : ''

  const policy = [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "font-src 'self'",
    // Small pictures are built into the code.
    "img-src 'self' data:",
    // Live updates use a WebSocket.
    `connect-src 'self' ${supabase} ${supabase.replace(/^http/, 'ws')}`.trim(),
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; ')

  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      },
    ],
  }
}
