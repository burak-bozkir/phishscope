import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// public/_headers dosyasındaki "/*" bloğunu okur. Böylece Netlify'daki güvenlik başlıkları
// `npm run preview` ile yerelde de denenebilir ve iki yerde ayrı ayrı yazılmaz.
function netlifyHeaders() {
  const headers = {}
  let inBlock = false
  for (const line of readFileSync('public/_headers', 'utf8').split(/\r?\n/)) {
    if (line.trim() === '' || line.trim().startsWith('#')) continue
    if (!line.startsWith(' ')) {
      inBlock = line.trim() === '/*'
      continue
    }
    if (inBlock) {
      const i = line.indexOf(':')
      headers[line.slice(0, i).trim()] = line.slice(i + 1).trim()
    }
  }
  return headers
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: { headers: netlifyHeaders() },
  build: {
    // Vite 4 KB'tan küçük dosyaları CSS'in içine "data:" olarak gömer. CSP fontlarda yalnızca
    // kendi dosyalarımıza izin verdiği (font-src 'self') için fontlar ayrı dosya olarak kalmalı.
    assetsInlineLimit: (file) => (file.endsWith('.woff2') || file.endsWith('.woff') ? false : undefined),
  },
})
