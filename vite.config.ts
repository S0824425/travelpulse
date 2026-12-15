import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    watch: {
      // Редакторы делают атомарные сохранения через временные каталоги;
      // chokidar на Windows падает с EBUSY, если пытается следить за ними.
      ignored: ['**/*.tmpdir/**', '**/*.tmp', '**/dist/**'],
    },
  },
})
