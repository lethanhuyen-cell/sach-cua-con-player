import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { isSupabaseConfigured } from './lib/repository';
import { isR2Configured } from './lib/r2';
import { libraryRoutes } from './routes/library';
import { adminRoutes } from './routes/admin';
import { submissionRoutes } from './routes/submissions';

const app = new Hono();

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  '*',
  cors({
    origin: (origin) => {
      if (!origin) return allowedOrigins[0] || 'http://localhost:3000';
      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return origin;
      }
      return '';
    },
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'X-Submit-Key', 'X-Ingest-Key', 'X-Studio-Token'],
    credentials: true,
    maxAge: 86400
  })
);

app.use('*', async (c, next) => {
  await next();
  c.header('X-Robots-Tag', 'noindex, nofollow, noarchive');
});

app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    service: 'thu-vien-doi-mo-backend',
    storage: isSupabaseConfigured() ? 'supabase' : 'local',
    media: isR2Configured() ? 'r2' : 'local',
    timestamp: new Date().toISOString()
  });
});

// Serve locally uploaded files from backend/storage/uploads/* with Range support
const MIME_BY_EXT: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.wav': 'audio/wav',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp'
};

app.get('/uploads/*', (c) => {
  const reqPath = c.req.path.replace(/^\/uploads\//, '');
  const uploadsRoot = path.resolve(process.cwd(), 'storage', 'uploads');
  const resolved = path.resolve(uploadsRoot, reqPath);

  if (!resolved.startsWith(uploadsRoot) || !fs.existsSync(resolved)) {
    return c.json({ error: 'Không tìm thấy tệp.' }, 404);
  }

  const stat = fs.statSync(resolved);
  if (!stat.isFile()) {
    return c.json({ error: 'Không tìm thấy tệp.' }, 404);
  }

  const ext = path.extname(resolved).toLowerCase();
  const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';
  const range = c.req.header('range');

  if (range) {
    const match = range.match(/bytes=(\d*)-(\d*)/);
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
      if (start <= end && start < stat.size) {
        const chunkSize = end - start + 1;
        const fd = fs.openSync(resolved, 'r');
        const buf = Buffer.alloc(chunkSize);
        fs.readSync(fd, buf, 0, chunkSize, start);
        fs.closeSync(fd);
        return new Response(buf, {
          status: 206,
          headers: {
            'Content-Type': contentType,
            'Content-Range': `bytes ${start}-${end}/${stat.size}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': String(chunkSize),
            'Cache-Control': 'public, max-age=31536000, immutable'
          }
        });
      }
    }
  }

  const data = fs.readFileSync(resolved);
  return new Response(data, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes',
      'Content-Length': String(stat.size),
      'Cache-Control': 'public, max-age=31536000, immutable'
    }
  });
});

app.route('/api', libraryRoutes);
app.route('/api/submissions', submissionRoutes);
app.route('/api/admin', adminRoutes);

app.notFound((c) => c.json({ error: 'API endpoint không tồn tại.' }, 404));

app.onError((err, c) => {
  console.error('[Backend Error]', err);
  return c.json(
    {
      error: 'Máy chủ Backend gặp sự cố tạm thời. Vui lòng thử lại sau.'
    },
    500
  );
});

export { app };

if (!process.env.VERCEL && process.env.DOI_MO_NO_LISTEN !== '1') {
  const port = Number(process.env.PORT || 4000);

  const server = serve(
    {
      fetch: app.fetch,
      port
    },
    (info) => {
      console.log(
        `[thu-vien-doi-mo-backend] Running independently on http://localhost:${info.port}`
      );
    }
  );

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
