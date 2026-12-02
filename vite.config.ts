import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { relative } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const root = fileURLToPath(new URL('.', import.meta.url))

/* Scoped-style ids of the original build (data-v-xxxxxxxx), keyed by component path.
   Keeping them makes patches/patches.css and the overlays keep working unchanged. */
const scopeIds: Record<string, string> = JSON.parse(readFileSync(new URL('./src/scope-ids.json', import.meta.url), 'utf8'))

/* `vite build --mode single` (npm run build:single): one self-contained HTML page. Every image and font becomes a
   data: URI, the CSS and the JS are one file each, and tools/inline-single.mjs puts both into the page. */
export default defineConfig(({ mode }) => ({
  build:
    mode === 'single'
      ? {
          outDir: 'dist-single',
          assetsInlineLimit: () => true,
          cssCodeSplit: false,
          modulePreload: false,
          rolldownOptions: { output: { inlineDynamicImports: true } },
        }
      : {},
  plugins: [
    vue({
      features: {
        componentIdGenerator: (filepath, source, isProduction, getHash) =>
          scopeIds[relative(root, filepath).replace(/\\/g, '/')] ?? getHash(relative(root, filepath) + (isProduction ? source : '')),
      },
    }),
  ],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: {
    host: '0.0.0.0',
    port: 5185,
    strictPort: true,
    watch: process.env.VITE_POLL === '1' ? { usePolling: true, interval: 300 } : undefined,
  },
}))
