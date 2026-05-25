import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES === 'true' ? '/TODO-project-management-app/' : '/',
  build: {
    emptyOutDir: false,
      base: '/project/',
  },
});
