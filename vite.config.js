import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Endereço base do site. No GitHub Pages quem define é o workflow
  // (.github/workflows/deploy.yml): '/' no repositório rinaldosbj.github.io,
  // '/nome-do-repositorio/' em qualquer outro. Na Vercel e no computador, '/'.
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  define: {
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
});
