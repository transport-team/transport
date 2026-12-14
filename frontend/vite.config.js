import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true, // 백엔드 CORS가 5173만 허용하므로 포트가 사용 중이면 다른 포트로 뜨지 않고 멈춘다
    // ngrok 시연: 외부 HTTPS 주소(*.ngrok-free.dev 등)로 들어온 접속을 허용한다
    allowedHosts: ['.ngrok-free.dev', '.ngrok-free.app'],
    // /api 요청을 백엔드로 넘긴다 (운영의 Nginx 역할). .env의 VITE_API_HOST를 비우면 이 경로로 간다
    proxy: {
      '/api': { target: 'http://localhost:8080' },
    },
  },
})
