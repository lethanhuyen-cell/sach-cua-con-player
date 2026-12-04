import React from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { serverFetchAdminLibrary } from '@/lib/apiClient';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const reqHeaders = await headers();
  const cookieHeader = reqHeaders.get('cookie') || undefined;

  const { status, data } = await serverFetchAdminLibrary(cookieHeader);
  if (status === 401) {
    redirect('/admin/login');
  }
  if (!data) {
    return (
      <main className="mx-auto max-w-xl px-6 py-16 text-center">
        <h1 className="font-serif text-xl font-semibold">
          Máy chủ Backend đang tạm bảo trì
        </h1>
        <p className="mt-3 text-sm opacity-75">
          Giao diện quản trị vẫn hoạt động bình thường nhưng chưa thể kết nối tới dịch vụ Backend API. Vui lòng kiểm tra tiến trình Backend và tải lại trang.
        </p>
      </main>
    );
  }

  return (
    <AdminDashboardClient
      activeBooks={data.activeBooks}
      trashedBooks={data.trashedBooks}
      trashedEpisodes={data.trashedEpisodes}
      voiceProfiles={data.voiceProfiles}
      initialPublishSettings={data.publishSettings}
      ingestLogs={data.ingestLogs}
      pendingRevisions={data.pendingRevisions}
      studioBindings={data.studioBindings}
    />
  );
}
