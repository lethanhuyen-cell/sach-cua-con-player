import React from 'react';
import { notFound } from 'next/navigation';
import { serverFetchPublishedLibrary } from '@/lib/apiClient';
import { BookDetailClient } from '@/components/library/BookDetailClient';

export const dynamic = 'force-dynamic';

export default async function BookDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const books = await serverFetchPublishedLibrary();
  const book = books.find((b) => b.slug === slug);

  if (!book) {
    notFound();
  }

  return <BookDetailClient book={book} />;
}
