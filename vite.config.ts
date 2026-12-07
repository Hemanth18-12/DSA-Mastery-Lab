import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import handler from './server/handler';
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const name of [
    'APP_URL',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'SESSION_SECRET',
    'DATABASE_URL',
  ])
    if (env[name] && !process.env[name]) process.env[name] = env[name];
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'dsa-local-api',
        configurePreviewServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url?.startsWith('/api/')) void handler(req, res);
            else next();
          });
        },
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url?.startsWith('/api/')) void handler(req, res);
            else next();
          });
        },
      },
    ],
    server: { port: 5173, strictPort: true },
    build: { chunkSizeWarningLimit: 1600 },
  };
});
