import react from '@vitejs/plugin-react-swc'
import { defineConfig } from 'vite'
import { devApi } from './server/vite-api.ts'
import { seo } from './server/vite-seo.ts'

export default defineConfig({
  plugins: [react(), seo(), devApi()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'firebase', test: /node_modules[\\/](@firebase|firebase|idb)[\\/]/ },
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
            { name: 'chess', test: /node_modules[\\/]chess\.js[\\/]/ },
            { name: 'openings', test: /analysis[\\/]openings\.data\.ts$/ },
          ],
        },
      },
    },
  },
})
