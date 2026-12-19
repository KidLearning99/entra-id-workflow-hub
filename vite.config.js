import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5178,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('/node_modules/')) {
            if (
              normalized.includes('/react/') ||
              normalized.includes('/react-dom/') ||
              normalized.includes('/scheduler/') ||
              normalized.includes('/lucide-react/')
            ) {
              return 'vendor';
            }
          }
          if (normalized.includes('/src/data/theory/')) {
            return 'workflow-theory';
          }
          if (normalized.includes('/src/data/')) {
            if (
              normalized.includes('workflowsConditionalAccess') ||
              normalized.includes('workflowsAppsDeep') ||
              normalized.includes('workflowsExternalDeep')
            ) {
              return 'workflow-data-access';
            }
            return 'workflow-data-core';
          }
        },
      },
    },
  },
});
