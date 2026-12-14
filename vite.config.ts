import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { isSecretSupabaseKey } from './src/lib/supabaseKey.ts'

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, import.meta.dirname, 'VITE_')
  stopIfSecretKeyIsPublic(env)
  if (command === 'build') warnIfNotConfigured(env)

  return {
    plugins: [react(), tailwindcss(), contentSecurityPolicy(env.VITE_SUPABASE_URL)],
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

/** Without these, the app builds but every visitor sees a message that it isn't available. */
function warnIfNotConfigured(env: Record<string, string>) {
  for (const name of ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY']) {
    if (!env[name]?.trim()) {
      console.warn(`\n${name} isn't set. Set it, then build again, or the app won't work.`)
    }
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
