import { execFile } from 'child_process';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { getLocalDbPath, isSupabaseConfigured } from './repository';

const execFileAsync = promisify(execFile);

export interface CloudSyncStatus {
  mode: 'supabase_live' | 'git_vercel';
  remotes: string[];
  hasPendingChanges: boolean;
  pendingPaths: string[];
}

export interface CloudSyncResult {
  synced: boolean;
  mode: 'supabase_live' | 'git_vercel';
  committed: boolean;
  pushedRemotes: string[];
  failedRemotes: { remote: string; error: string }[];
  pendingPaths: string[];
  message: string;
}

const SAFE_REPO_PREFIXES = [
  'data/library_db.json',
  'frontend/data/library_db.json',
  'backend/data/library_db.json',
  'public/audio/',
  'public/images/'
];

function findRepoRoot(): string | null {
  const dbDir = path.dirname(getLocalDbPath());
  const candidates = [
    path.resolve(dbDir, '..'),
    path.resolve(process.cwd(), '..'),
    process.cwd()
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, '.git')) && fs.existsSync(path.join(dir, 'data'))) {
      return dir;
    }
  }
  return null;
}

function isSafeLibrarySyncPath(relPath: string): boolean {
  const norm = relPath.replace(/\\/g, '/').replace(/^"|"$/g, '').trim();
  return SAFE_REPO_PREFIXES.some(
    (prefix) => norm === prefix || norm.startsWith(prefix)
  );
}

async function runGit(repoRoot: string, args: string[]): Promise<string> {
  const { stdout } = await execFileAsync('git', args, {
    cwd: repoRoot,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    maxBuffer: 10 * 1024 * 1024
  });
  return stdout.replace(/[\r\n]+$/, '');
}

function parseGitStatusPaths(statusOutput: string): string[] {
  const paths: string[] = [];
  for (const rawLine of statusOutput.split('\n')) {
    if (!rawLine || rawLine.length < 3) continue;
    const match = rawLine.match(/^[ MADRCU?!]{1,2}\s+(.+)$/);
    let filePart = (match ? match[1] : rawLine.slice(3)).trim();
    if (filePart.includes(' -> ')) {
      filePart = filePart.split(' -> ').pop()?.trim() || filePart;
    }
    if (filePart.startsWith('"') && filePart.endsWith('"')) {
      filePart = filePart.slice(1, -1);
    }
    if (filePart && isSafeLibrarySyncPath(filePart)) {
      paths.push(filePart);
    }
  }
  return Array.from(new Set(paths));
}

export async function getCloudSyncStatus(): Promise<CloudSyncStatus> {
  if (isSupabaseConfigured()) {
    return {
      mode: 'supabase_live',
      remotes: [],
      hasPendingChanges: false,
      pendingPaths: []
    };
  }

  const repoRoot = findRepoRoot();
  if (!repoRoot) {
    return {
      mode: 'git_vercel',
      remotes: [],
      hasPendingChanges: false,
      pendingPaths: []
    };
  }

  try {
    const remotesOut = await runGit(repoRoot, ['remote']);
    const remotes = remotesOut
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const statusOut = await runGit(repoRoot, [
      '-c',
      'core.quotePath=false',
      'status',
      '--porcelain',
      '--',
      'data/library_db.json',
      'public/audio',
      'public/images'
    ]);
    const pendingPaths = parseGitStatusPaths(statusOut);
    return {
      mode: 'git_vercel',
      remotes,
      hasPendingChanges: pendingPaths.length > 0,
      pendingPaths
    };
  } catch {
    return {
      mode: 'git_vercel',
      remotes: [],
      hasPendingChanges: false,
      pendingPaths: []
    };
  }
}

export async function syncLibraryToVercelGit(opts?: {
  message?: string;
  extraSafePaths?: string[];
}): Promise<CloudSyncResult> {
  if (isSupabaseConfigured()) {
    return {
      synced: true,
      mode: 'supabase_live',
      committed: false,
      pushedRemotes: [],
      failedRemotes: [],
      pendingPaths: [],
      message: 'Dữ liệu đã lưu trực tiếp trên Cloud Supabase / R2.'
    };
  }

  const repoRoot = findRepoRoot();
  if (!repoRoot) {
    return {
      synced: false,
      mode: 'git_vercel',
      committed: false,
      pushedRemotes: [],
      failedRemotes: [],
      pendingPaths: [],
      message: 'Không tìm thấy kho Git gốc để đồng bộ Vercel.'
    };
  }

  const status = await getCloudSyncStatus();
  const safeExtras = (opts?.extraSafePaths || [])
    .map((p) => p.replace(/\\/g, '/'))
    .filter((p) => isSafeLibrarySyncPath(p) && fs.existsSync(path.join(repoRoot, p)));

  const candidatePaths = Array.from(new Set([...status.pendingPaths, ...safeExtras]));
  if (candidatePaths.length === 0) {
    return {
      synced: true,
      mode: 'git_vercel',
      committed: false,
      pushedRemotes: [],
      failedRemotes: [],
      pendingPaths: [],
      message: 'Không có thay đổi dữ liệu hay media mới cần đồng bộ lên Cloud.'
    };
  }

  // Stage ONLY safe library data & media paths — never touch unrelated working-tree edits
  await runGit(repoRoot, ['add', '--', ...candidatePaths]);

  const stagedOut = await runGit(repoRoot, ['diff', '--cached', '--name-only', '--', ...candidatePaths]);
  let committed = false;
  if (stagedOut) {
    const msg =
      (opts?.message || '').trim() ||
      `chore(library): sync published content (${new Date().toISOString().slice(0, 16)}Z)`;
    await runGit(repoRoot, ['commit', '-m', msg, '--', ...candidatePaths]);
    committed = true;
  }

  const targetRemotes = ['origin', 'vercel-origin'].filter((r) =>
    status.remotes.includes(r)
  );
  const remotesToPush = targetRemotes.length > 0 ? targetRemotes : status.remotes.slice(0, 1);

  const pushedRemotes: string[] = [];
  const failedRemotes: { remote: string; error: string }[] = [];

  for (const remote of remotesToPush) {
    try {
      await runGit(repoRoot, ['push', remote, 'HEAD']);
      pushedRemotes.push(remote);
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err);
      failedRemotes.push({ remote, error });
    }
  }

  const synced = pushedRemotes.length > 0 && failedRemotes.length === 0;
  const message = synced
    ? `Đã đồng bộ lên Vercel Cloud (${pushedRemotes.join(', ')}).`
    : pushedRemotes.length > 0
      ? `Đã đẩy lên ${pushedRemotes.join(', ')}, nhưng lỗi ở ${failedRemotes.map((f) => f.remote).join(', ')}.`
      : `Đã lưu cục bộ và commit, nhưng chưa đẩy được lên Cloud: ${failedRemotes.map((f) => f.error).join('; ')}`;

  return {
    synced,
    mode: 'git_vercel',
    committed,
    pushedRemotes,
    failedRemotes,
    pendingPaths: candidatePaths,
    message
  };
}
