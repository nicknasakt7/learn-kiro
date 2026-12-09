import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' ให้เปิดไฟล์ใน dist/ แบบ static ได้
// server.fs.allow ให้ dev server อ่านไฟล์ CSS ใน ../design-system/ ได้ (ใช้ร่วมทุกโปรเจกต์)
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    fs: { allow: ['..'] },
  },
});
