import React from 'react';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { serverFetchEpisodeWithContext } from '@/lib/apiClient';
import { EpisodeReaderClient } from '@/components/library/EpisodeReaderClient';

export const dynamic = 'force-dynamic';

export default async function EpisodeReaderPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const wantsPreview = sp?.preview === '1';
  const reqHeaders = await headers();
  const cookieHeader = reqHeaders.get('cookie') || undefined;

  const ctx = await serverFetchEpisodeWithContext(id, wantsPreview, cookieHeader);
  if (!ctx) {
    notFound();
  }

  return (
    <EpisodeReaderClient
      book={ctx.book}
      episode={ctx.episode}
      prevEpisode={ctx.prevEpisode}
      nextEpisode={ctx.nextEpisode}
      isPreview={ctx.isPreview}
    />
  );
}
