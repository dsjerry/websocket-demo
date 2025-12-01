import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 9090,
    proxy: {
      // 代理WebSocket请求到后端服务器
      '/ws': {
        target: 'ws://localhost:9091',
        ws: true,
        changeOrigin: true
      }
    }
  }
});
