import React from 'react';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { serverCheckAdminSession, serverFetchAdminLibrary } from '@/lib/apiClient';
import { AdminBookEditorClient } from '@/components/admin/AdminBookEditorClient';

export const dynamic = 'force-dynamic';

export default async function AdminBookEditorPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const reqHeaders = await headers();
  const cookieHeader = reqHeaders.get('cookie') || undefined;
  const { id } = await params;

  if (id === 'new') {
    if (!(await serverCheckAdminSession(cookieHeader))) {
      redirect('/admin/login');
    }
    return <AdminBookEditorClient initialBook={null} />;
  }

  const { status, data } = await serverFetchAdminLibrary(cookieHeader);
  if (status === 401) {
    redirect('/admin/login');
  }
  if (!data) {
    notFound();
  }

  const book = data.activeBooks.find((b) => b.id === id);
  if (!book) {
    notFound();
  }

  return <AdminBookEditorClient initialBook={book} />;
}
