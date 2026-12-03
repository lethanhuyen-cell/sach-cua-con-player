import { NextResponse } from 'next/server';
import { getPublishedLibraryLocal } from '@/lib/staticLibraryFallback';

export const dynamic = 'force-dynamic';

export async function GET() {
  const books = getPublishedLibraryLocal();
  return NextResponse.json({ books });
}
