import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
const PUBLIC_BASE_PATH = '/insurance-claim-portal/react/';
export default defineConfig({
  base: PUBLIC_BASE_PATH,
  plugins: [react()],
})
