import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// `--mode native` builds the web part of the phone apps: same app, no service worker, since all files ship inside it.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      disable: mode === 'native',
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png', 'icons/icon.svg'],
      manifest: {
        name: 'Holy Rosary',
        short_name: 'Rosary',
        description: 'Pray the Holy Rosary bead by bead with a realistic 3D rosary.',
        display: 'standalone',
        orientation: 'any',
        start_url: './',
        scope: './',
        background_color: '#17120e',
        theme_color: '#17120e',
        categories: ['lifestyle', 'education'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Everything needed to pray is precached, so the app works fully offline after one visit.
        globPatterns: ['**/*.{js,css,html,svg,png,webp,jpg,hdr,json,woff2,mp3,ogg}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    outDir: mode === 'native' ? 'dist-native' : 'dist',
    target: 'es2022',
    chunkSizeWarningLimit: 1200,
  },
}))
