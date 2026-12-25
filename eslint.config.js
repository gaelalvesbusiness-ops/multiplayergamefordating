import js from '@eslint/js'
import prettier from 'eslint-config-prettier/flat'
import reactHooks from 'eslint-plugin-react-hooks'
import { reactRefresh } from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
  // The native projects hold a copy of the built app, and code of their own. The Edge Functions'
  // entry points run on Deno and are checked with deno check (docs/milestone-2/step-5); the code
  // they share, in supabase/functions/_shared, is checked here. The evidence folders in docs hold
  // scripts kept exactly as they ran once against the test project: records, not code to change.
  globalIgnores([
    'dist',
    'android',
    'ios',
    'src/types/database.ts',
    'supabase/functions/*/index.ts',
    'docs/**/evidence/**',
  ]),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    files: ['tests/**/*.ts'],
    rules: {
      // Node runs these without being waited for.
      '@typescript-eslint/no-floating-promises': [
        'error',
        {
          allowForKnownSafeCalls: [
            { from: 'package', name: ['test', 'describe', 'after'], package: 'node:test' },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite()],
    languageOptions: {
      globals: globals.browser,
    },
  },
  // Keep last: turns off rules that would conflict with Prettier.
  prettier,
])
