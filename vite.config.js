import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
// asb5e918aab08ad293
// asde9f3a1edf6bbf4a3
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: true, // 或者写成 '0.0.0.0'
      port: 5173, // 可选，指定端口
    proxy: {
      '/api/fixedfloat': {
        target: 'https://ff.io',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/fixedfloat/, '/api/v2'),
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.log('proxy error', err);
          });
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log('Sending Request to the Target:', req.method, req.url);
          });
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
          });
        },
      }
    }
  }
})