import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Tailwind is only used by the demo page. The toast itself is plain CSS.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
