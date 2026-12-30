import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** 仅保留现代浏览器全兼容的 woff2 KaTeX 字体，移除冗余 woff/ttf 声明，减轻首屏与部署体积 */
function katexWoff2OnlyPlugin(): Plugin {
  return {
    name: 'katex-woff2-only',
    enforce: 'pre',
    transform(code, id) {
      if (id.includes('katex') && id.endsWith('.css')) {
        const cleaned = code.replace(
          /url\([^)]+\.woff2\)\s*format\(["']woff2["']\)\s*,\s*url\([^)]+\.woff\)\s*format\(["']woff["']\)\s*,\s*url\([^)]+\.ttf\)\s*format\(["']truetype["']\)/g,
          (match) => {
            const woff2Match = match.match(/url\([^)]+\.woff2\)\s*format\(["']woff2["']\)/);
            return woff2Match ? woff2Match[0] : match;
          }
        );
        return { code: cleaned, map: null };
      }
      return null;
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [katexWoff2OnlyPlugin(), react(), tailwindcss()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          katex: ['katex'],
        },
      },
    },
  },
});
