import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Vite ko batate hain ki React aur Tailwind dono use karne hain
export default defineConfig({
  plugins: [react(), tailwindcss()],
})