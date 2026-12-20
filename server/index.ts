import express from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { createApp } from './app';
import { SessionStore } from './store';

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST || '127.0.0.1';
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

app.listen(port, host, () => {
  console.log(`À portée écoute sur ${host}:${port}`);
});
