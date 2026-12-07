import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Deployed at the root of https://sahil-bablani.github.io, so the base path is '/'.
export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    target: 'es2020',
    sourcemap: false,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
