import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

import { cloudflare } from "@cloudflare/vite-plugin";

function preloadHeroImage() {
  return {
    name: 'preload-hero-image',
    transformIndexHtml(html, ctx) {
      if (!ctx?.bundle) return html;
      const heroAsset = Object.values(ctx.bundle).find(
        (item) =>
          item.type === 'asset' &&
          item.fileName.includes('velaro-boutique-hero') &&
          item.fileName.endsWith('.webp')
      );
      if (!heroAsset) return html;
      return [
        {
          tag: 'link',
          attrs: {
            rel: 'preload',
            as: 'image',
            type: 'image/webp',
            href: `/${heroAsset.fileName}`,
            fetchpriority: 'high',
          },
          injectTo: 'head',
        },
      ];
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare(), preloadHeroImage()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  }
})