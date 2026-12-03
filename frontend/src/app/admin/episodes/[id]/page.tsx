import React from 'react';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { serverFetchAdminLibrary } from '@/lib/apiClient';
import { AdminEpisodeEditorClient } from '@/components/admin/AdminEpisodeEditorClient';

export const dynamic = 'force-dynamic';

export default async function AdminEpisodeEditorPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ bookId?: string }>;
}) {
  const reqHeaders = await headers();
  const cookieHeader = reqHeaders.get('cookie') || undefined;

  const { status, data } = await serverFetchAdminLibrary(cookieHeader);
  if (status === 401) {
    redirect('/admin/login');
  }
  if (!data) {
    notFound();
  }

  const { id } = await params;
  const sp = await searchParams;

  const { activeBooks, voiceProfiles } = data;
  if (activeBooks.length === 0) {
    redirect('/admin/books/new');
  }

  if (id === 'new') {
    const defaultBookId =
      activeBooks.find((b) => b.id === sp?.bookId)?.id || activeBooks[0].id;
    return (
      <AdminEpisodeEditorClient
        books={activeBooks}
        voiceProfiles={voiceProfiles}
        initialEpisode={null}
        defaultBookId={defaultBookId}
      />
    );
  }

  let foundEpisode = null;
  let ownerBookId = activeBooks[0].id;
  for (const b of activeBooks) {
    const ep = b.episodes.find((e) => e.id === id);
    if (ep) {
      foundEpisode = ep;
      ownerBookId = b.id;
      break;
    }
  }

  if (!foundEpisode) {
    notFound();
  }

  return (
    <AdminEpisodeEditorClient
      books={activeBooks}
      voiceProfiles={voiceProfiles}
      initialEpisode={foundEpisode}
      defaultBookId={ownerBookId}
    />
  );
}
