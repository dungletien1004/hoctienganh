import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  // NO_HMR=1 gives tests a server that does not reload the page while files are being edited
  server: process.env.NO_HMR ? { hmr: false, watch: null } : {},
  // sweeps over a whole year of puzzles run long while the machine is busy
  test: { testTimeout: 30000, exclude: ['node_modules/**', '.snap/**'] },
  build: { chunkSizeWarningLimit: 900, rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three/ }] } } } },
});
