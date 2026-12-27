import { defineConfig } from 'vite';
export default defineConfig({
  build: { rollupOptions: { input: ['index.html', 'lab/index.html', 'lab/static.html', 'lab/h6.html', 'lab/h7.html', 'lab/h8.html', 'lab/h9.html', 'lab/h10.html'] } },
});
