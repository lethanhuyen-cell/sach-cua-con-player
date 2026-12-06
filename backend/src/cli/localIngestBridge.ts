import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
process.env.DOI_MO_NO_LISTEN = '1';

function parseArgs(argv: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      out[key] = val;
    }
  }
  return out;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const method = (args.method || 'POST').toUpperCase();
  const routePath = args.path || '/api/submissions';
  const roleMode = args['role-mode'] || (args['submit-only'] ? 'submit' : 'auto');

  // Hard boundary in submit-only mode: reject any path outside /api/submissions
  if (roleMode === 'submit' && !routePath.startsWith('/api/submissions')) {
    process.stdout.write(
      JSON.stringify({
        status: 403,
        body: JSON.stringify({
          error:
            'Công cụ nộp bài chỉ được phép gửi vào /api/submissions, không có quyền truy cập khu vực điều hành.'
        })
      })
    );
    process.exit(1);
  }

  const submitKey = (process.env.SUBMIT_API_KEY || process.env.INGEST_API_KEY || '').trim();
  const headers = new Headers();

  if (args['studio-token']) {
    headers.set('x-studio-token', args['studio-token']);
  }

  if (args.bearer) {
    headers.set('Authorization', `Bearer ${args.bearer}`);
  } else if (roleMode === 'submit' || routePath.startsWith('/api/submissions')) {
    if (submitKey) {
      headers.set('x-submit-key', submitKey);
    } else {
      headers.set('x-local-submit', 'doi-mo-submit-only');
    }
  } else if (submitKey) {
    headers.set('x-ingest-key', submitKey);
  }

  let body: RequestInit['body'] | undefined;

  if (args['upload-file']) {
    const filePath = path.resolve(args['upload-file']);
    const buf = fs.readFileSync(filePath);
    const mimeType = args.mime || 'application/octet-stream';
    const fileName = path.basename(filePath);
    const file = new File([buf], fileName, { type: mimeType });

    const form = new FormData();
    form.append('file', file);
    form.append('kind', args.kind || 'image');
    form.append('bookSlug', args['book-slug'] || 'general');
    form.append('episodeCode', args['episode-code'] || '01');
    form.append('target', args.target || 'public_repo');
    if (args.role) {
      form.append('role', args.role);
    }
    body = form;
  } else if (method !== 'GET' && method !== 'HEAD') {
    const rawStdin = fs.readFileSync(0, 'utf8').trim();
    headers.set('Content-Type', 'application/json');
    body = rawStdin || '{}';
  }

  const { app } = await import('../index');
  const req = new Request(`http://localhost${routePath}`, {
    method,
    headers,
    body
  });

  const res = await app.fetch(req);
  const text = await res.text();
  process.stdout.write(JSON.stringify({ status: res.status, body: text }));
  process.exit(res.ok ? 0 : 1);
}

main().catch((err) => {
  process.stdout.write(
    JSON.stringify({
      status: 500,
      body: JSON.stringify({ error: err instanceof Error ? err.message : String(err) })
    })
  );
  process.exit(1);
});
