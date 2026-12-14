import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Saat development, permintaan /api dan /sanctum diteruskan ke backend Laravel,
// sehingga browser melihat satu alamat saja (tidak ada masalah CORS / cookie).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backend = env.BACKEND_URL || 'http://127.0.0.1:8000'

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': { target: backend, changeOrigin: true },
        '/sanctum': { target: backend, changeOrigin: true },
      },
    },
  }
})
