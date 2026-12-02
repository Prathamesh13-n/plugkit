import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  test: { environment: 'jsdom' },
  build:
    mode === 'lib'
      ? {
          lib: {
            entry: 'src/index.js',
            formats: ['es', 'cjs'],
            fileName: (format) => `plugkit-toast.${format === 'es' ? 'js' : 'cjs'}`,
            cssFileName: 'style',
          },
          rollupOptions: {
            external: ['react', 'react-dom', 'react/jsx-runtime'],
            // Lets Next.js App Router import the component directly.
            output: { banner: "'use client';", exports: 'named' },
          },
        }
      : {},
}))
