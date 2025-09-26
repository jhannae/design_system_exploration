import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vite.dev/config/
// Helper to conditionally load analyzer (set ANALYZE=1 env var)
const withAnalyzer = process.env.ANALYZE === '1';

export default defineConfig({
  plugins: [react(), ...(withAnalyzer ? [visualizer({ filename: 'dist/stats.html', gzipSize: true, brotliSize: true, open: false })] : [])],
  build: {
    chunkSizeWarningLimit: 900, // raise threshold (original default 500kB)
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react')) return 'vendor-react';
            if (id.includes('@fluentui')) return 'vendor-fluent';
            if (id.includes('d3')) return 'vendor-d3';
            // grouping other libs in a generic vendor chunk
            return 'vendor';
          }
          // Scenario-level splitting based on folder paths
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
})
