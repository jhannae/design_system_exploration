import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vite.dev/config/
// Helper to conditionally load analyzer (set ANALYZE=1 env var)
const withAnalyzer = process.env.ANALYZE === '1';

// Use function form so we can set a different base in dev (root) vs production (repo path for GitHub Pages)
export default defineConfig(({ command }) => {
  const isBuild = command === 'build';
  return {
    base: isBuild ? '/design_system_exploration/' : '/',
    plugins: [react(), ...(withAnalyzer ? [visualizer({ filename: 'dist/stats.html', gzipSize: true, brotliSize: true, open: false })] : [])],
    build: {
      chunkSizeWarningLimit: 900,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react')) return 'vendor-react';
              if (id.includes('@fluentui')) return 'vendor-fluent';
              if (id.includes('d3')) return 'vendor-d3';
              return 'vendor';
            }
            if (id.includes('/scenarios/')) {
              const match = id.split('/scenarios/')[1];
              if (match) {
                const name = match.split('/')[0];
                return `scenario-${name}`;
              }
            }
            return undefined;
          }
        }
      }
    }
  };
});
