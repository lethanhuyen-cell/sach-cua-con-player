import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { serverFetchPublishedLibrary } from '@/lib/apiClient';
import {
  getHallBySlug,
  LIBRARY_HALLS,
  resolveBookHalls,
  resolveLegacyHallSlug
} from '@/lib/halls';
import { HallShelfClient } from '@/components/library/HallShelfClient';

export const dynamic = 'force-dynamic';

export default async function HallDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hall = getHallBySlug(slug);
  if (!hall) {
    const legacyTarget = resolveLegacyHallSlug(slug);
    if (legacyTarget) {
      redirect(`/halls/${legacyTarget}`);
    }
    notFound();
  }

  const allBooks = await serverFetchPublishedLibrary();
  const booksInHall =
    hall.kind === 'new_arrivals'
      ? allBooks
      : allBooks.filter((b) => resolveBookHalls(b).some((h) => h.slug === hall.slug));
  const litHallSlugs = LIBRARY_HALLS.filter((h) =>
    h.kind === 'new_arrivals'
      ? allBooks.length > 0
      : allBooks.some((b) => resolveBookHalls(b).some((bh) => bh.slug === h.slug))
  ).map((h) => h.slug);

  return (
    <HallShelfClient
      hall={hall}
      booksInHall={booksInHall}
      litHallSlugs={litHallSlugs}
    />
  );
}
