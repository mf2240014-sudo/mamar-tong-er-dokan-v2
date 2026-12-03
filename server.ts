import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import ttsHandler from './api/tts.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.all('/api/tts', async (req, res) => {
    await ttsHandler(
      {
        method: req.method,
        query: req.query as Record<string, string | string[] | undefined>,
        body: req.body,
      },
      {
        status: (code: number) => {
          res.status(code);
          return {
            status: (nextCode: number) => {
              res.status(nextCode);
              return undefined as never;
            },
            setHeader: (name: string, value: string) => res.setHeader(name, value),
            send: (body) => res.send(body),
            json: (body) => res.json(body),
            end: (body?: string) => res.end(body),
          };
        },
        setHeader: (name: string, value: string) => res.setHeader(name, value),
        send: (body) => res.send(body),
        json: (body) => res.json(body),
        end: (body?: string) => res.end(body),
      }
    );
  });

  app.get('/_vercel/insights/*', (_req, res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).send('/* Vercel Web Analytics stub for local preview */');
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Mamar Tong Dokan server running at http://localhost:${port}`);
  });
}

startServer();
