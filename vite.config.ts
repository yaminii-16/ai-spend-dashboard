import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // the GitHub Pages workflow sets BASE_PATH to the repo name; locally it stays '/'
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  test: { environment: 'node' }
});
