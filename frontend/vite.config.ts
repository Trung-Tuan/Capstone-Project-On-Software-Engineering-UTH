import { defineConfig, type UserConfig } from 'vite'
import react from '@vitejs/plugin-react'

type ViteWithTestConfig = UserConfig & {
  test?: {
    globals?: boolean
    environment?: string
    setupFiles?: string
  }
}

const fromRoot = (relPath: string) =>
  decodeURIComponent(new URL(relPath, import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1')

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fromRoot('./src'),
      '@components': fromRoot('./src/components'),
      '@pages': fromRoot('./src/pages'),
      '@features': fromRoot('./src/features'),
      '@services': fromRoot('./src/services'),
      '@hooks': fromRoot('./src/hooks'),
      '@contexts': fromRoot('./src/contexts'),
      '@types': fromRoot('./src/types'),
      '@utils': fromRoot('./src/utils'),
      '@constants': fromRoot('./src/constants'),
      '@assets': fromRoot('./src/assets'),
      '@layouts': fromRoot('./src/layouts'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          router: ['react-router-dom'],
          axios: ['axios'],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
  },
} as ViteWithTestConfig)
