import js from '@eslint/js'
import nextVitals from 'eslint-config-next/core-web-vitals'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['.next/**', 'out/**', 'node_modules/**']),
  js.configs.recommended,
  ...nextVitals,
  {
    files: ['*.config.js', '.prettierrc.js', 'site.config.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: { module: 'writable', process: 'readonly' }
    }
  }
])
