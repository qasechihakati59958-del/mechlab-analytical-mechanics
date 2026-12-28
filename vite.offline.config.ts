import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * 离线单文件构建专用插件：仅保留现代移动端/桌面端全兼容的 woff2 字体，
 * 移除冗余的 woff/ttf 回退声明，使单文件 HTML 体积压缩约 65% 且离线无损渲染所有 KaTeX 公式。
 */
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

/** 离线单文件无需外部 manifest.webmanifest / icon.svg 请求，直接内联 SVG 图标并移除 manifest 链接 */
function cleanOfflineHtmlPlugin(): Plugin {
  const inlineIcon =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230F172A'/%3E%3Cellipse cx='32' cy='32' rx='23' ry='11' transform='rotate(-28 32 32)' fill='none' stroke='%23FFFFFF' stroke-width='3'/%3E%3Cellipse cx='32' cy='32' rx='23' ry='11' transform='rotate(28 32 32)' fill='none' stroke='%23CBD5E1' stroke-opacity='0.75' stroke-width='3'/%3E%3Ccircle cx='32' cy='32' r='5' fill='%23E8B858'/%3E%3C/svg%3E";
  return {
    name: 'clean-offline-html',
    enforce: 'post',
    transformIndexHtml(html) {
      return html
        .replace(/<link\s+rel="manifest"[^>]*>\s*/gi, '')
        .replace(/href="\.\/icon\.svg"/gi, `href="${inlineIcon}"`);
    },
  };
}

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [katexWoff2OnlyPlugin(), react(), tailwindcss(), viteSingleFile(), cleanOfflineHtmlPlugin()],
  build: {
    outDir: 'dist-offline',
    emptyOutDir: true,
    sourcemap: false,
    cssCodeSplit: false,
    assetsInlineLimit: 100_000_000,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
