import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        manifestFilename: 'manifest.json',
        includeAssets: [
          'favicon.ico',
          'apple-touch-icon.png',
          'pwa-44x44.png',
          'pwa-144x144.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'mstile-150x150.png',
          'mstile-310x310.png',
          'browserconfig.xml',
          'offline.html',
          'screenshots/screenshot-mobile.png',
          'screenshots/screenshot-desktop.png',
        ],
        manifest: {
          id: '/',
          name: 'NutriCoach Minceur - Coach Nutrition & Perte de Poids',
          short_name: 'NutriCoach',
          description:
            "NutriCoach Minceur : Application d'accompagnement minceur personnalisé : journal alimentaire, scanner photo IA, suivi du poids, recettes équilibrées sans gluten, hydratation et coach vocal IA.",
          start_url: '/',
          scope: '/',
          display: 'standalone',
          display_override: ['standalone', 'minimal-ui'],
          orientation: 'any',
          lang: 'fr-FR',
          dir: 'ltr',
          background_color: '#F8FAF8',
          theme_color: '#10B981',
          categories: ['health', 'fitness', 'lifestyle', 'food'],
          prefer_related_applications: false,
          related_applications: [
            {
              platform: 'play',
              url: 'https://play.google.com/store/apps/details?id=com.nutricoach.nutrition.coach',
              id: 'com.nutricoach.nutrition.coach',
            },
          ],
          launch_handler: {
            client_mode: ['navigate-existing', 'auto'],
          },
          edge_side_panel: {
            preferred_width: 480,
          },
          handle_links: 'preferred',
          protocol_handlers: [
            {
              protocol: 'web+nutricoach',
              url: '/?protocol_action=%s',
            },
          ],
          share_target: {
            action: '/?action=share',
            method: 'GET',
            params: {
              title: 'title',
              text: 'text',
              url: 'url',
            },
          },
          file_handlers: [
            {
              action: '/?action=scan',
              accept: {
                'image/*': ['.jpg', '.jpeg', '.png', '.webp'],
              },
            },
          ],
          icons: [
            {
              src: '/pwa-44x44.png',
              sizes: '44x44',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-144x144.png',
              sizes: '144x144',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          screenshots: [
            {
              src: '/screenshots/screenshot-mobile.png',
              sizes: '720x1280',
              type: 'image/png',
              form_factor: 'narrow',
              label: "Écran d'accueil, graphiques de poids et suivi des calories NutriCoach",
            },
            {
              src: '/screenshots/screenshot-desktop.png',
              sizes: '1280x720',
              type: 'image/png',
              form_factor: 'wide',
              label: 'Tableau de bord analytique complet sur ordinateur Windows et tablette',
            },
          ],
          shortcuts: [
            {
              name: 'Journal Alimentaire',
              short_name: 'Journal',
              description: 'Ajouter un repas au journal',
              url: '/?tab=journal',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Coach Nutritionnel IA',
              short_name: 'Coach IA',
              description: 'Poser une question au coach IA',
              url: '/?tab=aicoach',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Hydratation',
              short_name: 'Eau',
              description: "Ajouter un verre d'eau",
              url: '/?tab=hydration',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Recettes Équilibrées',
              short_name: 'Recettes',
              description: 'Découvrir des idées repas saines',
              url: '/?tab=recipes',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
          ],
        } as Record<string, unknown>,
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [
            /^\/api/,
            /^\/privacy/,
            /^\/delete-account/,
            /^\/tester/,
            /^\/manifest\./,
            /^\/browserconfig\.xml/,
            /^\/\.well-known/,
            /^\/well-known/,
          ],
          runtimeCaching: [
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
          enabled: true,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname || process.cwd(), '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
