import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { kegiatanResmi } from './src/data/kegiatanResmi.ts';
import { bangunDataSinkron } from './src/sync/kaldikSinkron.ts';

/**
 * JANGAN DIHAPUS — sinkron ke SIMPEL IQIS (lihat SINKRON-SIMPEL.md).
 *
 * Setiap `vite build` (termasuk build otomatis Vercel sesudah commit dari AI Studio) menulis `kaldik-sinkron.json` ke
 * folder hasil build. SIMPEL membaca https://kaldik.smk.iqis.sch.id/kaldik-sinkron.json dan menyalin kegiatannya ke
 * Kalender Pendidikan SMKIT di SIMPEL. Tanpa plugin ini SIMPEL berhenti menyalin (dan memberi tahu petugas IT).
 */
const kaldikSinkronPlugin = (): Plugin => ({
  name: 'kaldik-sinkron',
  apply: 'build',
  generateBundle() {
    const data = bangunDataSinkron(kegiatanResmi(), process.env.VERCEL_GIT_COMMIT_SHA || null);

    this.emitFile({
      type: 'asset',
      fileName: 'kaldik-sinkron.json',
      source: JSON.stringify(data, null, 1),
    });
  },
});

// Plugin to ensure server.ws and environments safely handle send calls when HMR is disabled in AI Studio
const safeWsPlugin = (): Plugin => ({
  name: 'safe-ws-plugin',
  configureServer(server) {
    if (!server.ws) {
      server.ws = {
        send: () => {},
        close: () => {},
        on: () => {},
        off: () => {},
        clients: new Set(),
      } as unknown as typeof server.ws;
    } else if (typeof server.ws.send !== 'function') {
      server.ws.send = () => {};
    }

    // Guard server.environments hot send
    if (server.environments) {
      for (const env of Object.values(server.environments)) {
        if (env && !env.hot) {
          (env as unknown as { hot: unknown }).hot = {
            send: () => {},
            close: () => {},
            on: () => {},
            off: () => {},
          };
        } else if (env?.hot && typeof env.hot.send !== 'function') {
          env.hot.send = () => {};
        }
      }
    }
  },
});

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      safeWsPlugin(),
      kaldikSinkronPlugin(),
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'manifest.json', 'favicon.ico'],
        manifest: {
          id: '/',
          name: 'Kalender Akademik SMK IT Ibnul Qayyim',
          short_name: 'KaldikSMKIT',
          description: 'Sistem Informasi Kalender Akademik Resmi SMK IT Ibnul Qayyim Makassar Tahun Pelajaran 2026/2027',
          start_url: './',
          scope: './',
          display: 'standalone',
          orientation: 'portrait',
          theme_color: '#143c14',
          background_color: '#143c14',
          icons: [
            {
              src: './icon.svg',
              sizes: '192x192 512x512',
              type: 'image/svg+xml',
              purpose: 'any',
            },
            {
              src: './icon.svg',
              sizes: '512x512',
              type: 'image/svg+xml',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          runtimeCaching: [
            {
              // Navigation / App Document Shell (StaleWhileRevalidate for instant offline recovery)
              urlPattern: ({ request }) => request.mode === 'navigate',
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'app-pages-cache',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 * 30, // 30 hari
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              // Scripts, Styles & Manifest (StaleWhileRevalidate for synchronization)
              urlPattern: ({ request }) =>
                request.destination === 'script' ||
                request.destination === 'style' ||
                request.destination === 'manifest',
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'app-static-resources-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 30, // 30 hari
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              // Image assets & icons
              urlPattern: ({ request }) => request.destination === 'image',
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'app-images-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 60, // 60 hari
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve('.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      forwardConsole: false,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

