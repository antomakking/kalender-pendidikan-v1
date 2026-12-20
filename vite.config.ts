import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA, type VitePWAOptions } from 'vite-plugin-pwa';
import { kegiatanResmi } from './src/data/kegiatanResmi.ts';
import { bangunDataSinkron } from './src/sync/kaldikSinkron.ts';

const BRAND_COLOR = '#0f3d1e';
const THIRTY_DAYS = 60 * 60 * 24 * 30;
const ONE_YEAR = 60 * 60 * 24 * 365;

type RuntimeCaching = NonNullable<NonNullable<VitePWAOptions['workbox']>['runtimeCaching']>[number];
type UrlMatcher = Extract<RuntimeCaching['urlPattern'], (...args: never[]) => unknown>;

/** Cache "stale-while-revalidate": tampil instan dari cache, diperbarui diam-diam di latar. */
const swrCache = (cacheName: string, urlPattern: UrlMatcher, maxEntries: number, maxAgeSeconds: number): RuntimeCaching => ({
  urlPattern,
  handler: 'StaleWhileRevalidate',
  options: { cacheName, expiration: { maxEntries, maxAgeSeconds }, cacheableResponse: { statuses: [0, 200] } },
});

/** Font Google jarang berubah, jadi cukup diambil sekali lalu disimpan setahun. */
const fontCache = (cacheName: string, urlPattern: RegExp): RuntimeCaching => ({
  urlPattern,
  handler: 'CacheFirst',
  options: { cacheName, expiration: { maxEntries: 10, maxAgeSeconds: ONE_YEAR }, cacheableResponse: { statuses: [0, 200] } },
});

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

/** Pratinjau Google AI Studio mematikan HMR; plugin ini mencegah galat `send` saat soket HMR tidak ada. */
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
        injectRegister: 'auto',
        includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'logo-smkit.png'],
        manifest: {
          id: '/',
          name: 'Kalender Pendidikan SMK IT Ibnul Qayyim',
          short_name: 'Kaldik SMKIT',
          description: 'Kalender Pendidikan resmi SMK Islam Terpadu Ibnul Qayyim Makassar',
          lang: 'id',
          start_url: './',
          scope: './',
          display: 'standalone',
          orientation: 'portrait',
          theme_color: BRAND_COLOR,
          background_color: BRAND_COLOR,
          categories: ['education', 'productivity'],
          icons: [
            { src: './icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          runtimeCaching: [
            swrCache('app-pages-cache', ({ request }) => request.mode === 'navigate', 50, THIRTY_DAYS),
            swrCache(
              'app-static-resources-cache',
              ({ request }) => ['script', 'style', 'manifest'].includes(request.destination),
              60,
              THIRTY_DAYS,
            ),
            swrCache('app-images-cache', ({ request }) => request.destination === 'image', 60, THIRTY_DAYS * 2),
            fontCache('google-fonts-cache', /^https:\/\/fonts\.googleapis\.com\/.*/i),
            fontCache('gstatic-fonts-cache', /^https:\/\/fonts\.gstatic\.com\/.*/i),
          ],
        },
        devOptions: { enabled: false },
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

