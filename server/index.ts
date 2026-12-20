import express from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { createApp } from './app';
import { SessionStore } from './store';

const port = Number(process.env.PORT ?? 3001);
const app = createApp(new SessionStore());

if (process.env.NODE_ENV === 'production') {
  const distPath = path.resolve('dist');
  if (!existsSync(path.join(distPath, 'index.html'))) {
    throw new Error('Le build frontend est absent. Exécutez npm run build avant npm start.');
  }
  app.use(express.static(distPath));
  app.get('*', (request, response, next) => {
    if (request.path.startsWith('/api/')) {
      next();
      return;
    }
    response.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(port, '127.0.0.1', () => {
  console.log(`À portée écoute sur http://127.0.0.1:${port}`);
});
