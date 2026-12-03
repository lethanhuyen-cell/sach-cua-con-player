import { NextResponse } from 'next/server';
import { getEpisodeWithContextLocal } from '@/lib/staticLibraryFallback';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const ctx = getEpisodeWithContextLocal(id);
  if (!ctx) {
    return NextResponse.json({ error: 'Không tìm thấy tập truyện.' }, { status: 404 });
  }
  return NextResponse.json(ctx);
}
