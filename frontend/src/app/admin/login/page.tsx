'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiUrl, setClientAdminSession } from '@/lib/apiClient';
import { ChevronLeftIcon, EyeIcon, LockIcon } from '@/components/ui/Icons';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Vui lòng nhập mật khẩu quản trị.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(apiUrl('/api/admin/login'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Đăng nhập không thành công.');
        setLoading(false);
        return;
      }
      if (data.token) {
        setClientAdminSession(data.token, data.maxAge);
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Không thể kết nối tới máy chủ. Vui lòng thử lại.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-5 py-6 flex flex-col justify-between">
      <div>
        <Link
          href="/"
          style={{ color: 'var(--text-secondary)' }}
          className="h-10 inline-flex items-center gap-1 text-xs font-medium"
        >
          <ChevronLeftIcon size={16} />
          <span>Về Trang chủ Thư viện</span>
        </Link>
      </div>

      <div
        style={{
          backgroundColor: 'var(--bg-elevated)',
          border: '1px solid var(--border-hairline)'
        }}
        className="rounded-[12px] p-6 my-auto space-y-5 max-w-[440px] w-full mx-auto"
      >
        <div className="space-y-1">
          <div
            style={{ color: 'var(--accent-primary)' }}
            className="inline-flex items-center gap-1.5 vn-eyebrow"
          >
            <LockIcon size={14} />
            <span>Xưởng Sách Gia Đình</span>
          </div>
          <h1 className="text-[22px] font-bold font-editorial">Đăng nhập Quản trị</h1>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Khu vực dành riêng cho Chủ thư viện để thêm bộ sách, biên tập tập truyện, tải bản thu giọng đọc và tranh minh họa.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-password" className="block text-xs font-medium mb-1.5">
              Mật khẩu Chủ thư viện
            </label>
            <div
              style={{
                backgroundColor: 'var(--bg-canvas)',
                border: '1px solid var(--border-hairline)'
              }}
              className="input-shell h-11 px-3.5 rounded-[8px] flex items-center gap-2"
            >
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu quản trị..."
                className="flex-1 bg-transparent text-base sm:text-sm outline-none min-w-0"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  color: showPassword ? 'var(--accent-primary)' : 'var(--text-secondary)'
                }}
                className="w-9 h-9 -mr-1.5 rounded-[6px] flex items-center justify-center shrink-0 hover:bg-[var(--bg-surface)] transition"
              >
                <EyeIcon size={16} />
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--accent-berry)'
              }}
              className="p-3 rounded-[8px] text-xs leading-relaxed"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-primary-fg)'
            }}
            className="w-full h-11 rounded-[8px] text-sm font-semibold disabled:opacity-50"
          >
            {loading ? 'Đang xác thực...' : 'Mở Xưởng Sách'}
          </button>
        </form>
      </div>

      <p className="text-center text-[11px]" style={{ color: 'var(--text-secondary)' }}>
        Người nghe gia đình vào thẳng đường dẫn chính không cần mật khẩu này.
      </p>
    </div>
  );
}
