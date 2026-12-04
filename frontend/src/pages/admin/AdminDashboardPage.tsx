import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService, type AdminDashboardStats } from '@services/adminService';
import { ROUTES } from '@constants/index';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    adminService.getDashboardStats()
      .then(setStats)
      .catch(err => {
        const error = err as { message?: string };
        setErrorMsg(error.message || 'Không thể tải thống kê bảng điều khiển.');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-16)' }}>
        <LoadingSpinner />
      </div>
    );
  }

  const statItems = [
    {
      label: 'Tổng số bài đăng',
      value: stats?.totalPosts ?? 0,
      icon: '📋',
      color: '#3b82f6',
      link: ROUTES.ADMIN_POSTS,
    },
    {
      label: 'Bài đăng chờ duyệt',
      value: stats?.pendingPosts ?? 0,
      icon: '⏳',
      color: '#f59e0b',
      link: ROUTES.ADMIN_POSTS,
    },
    {
      label: 'Đồ vật đã trao trả',
      value: (stats as any)?.returnedItems ?? (stats as any)?.resolvedPosts ?? 0,
      icon: '🎉',
      color: '#10b981',
      link: ROUTES.ADMIN_POSTS,
    },
    {
      label: 'Tổng người dùng',
      value: stats?.totalUsers ?? 0,
      icon: '👥',
      color: '#8b5cf6',
      link: ROUTES.ADMIN_USERS,
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginBottom: 'var(--space-1)' }}>
          Tổng quan Quản trị UTH
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
          Theo dõi số liệu hoạt động và kiểm duyệt thông tin toàn hệ thống Lost &amp; Found UTH
        </p>
      </div>

      {errorMsg && (
        <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 16px', borderRadius: '8px', marginBottom: '24px' }}>
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 'var(--space-4)',
        marginBottom: 'var(--space-8)'
      }}>
        {statItems.map(item => (
          <Link
            key={item.label}
            to={item.link}
            style={{
              background: 'var(--bg-card, #fff)',
              border: '1px solid var(--border-color, #e2e8f0)',
              borderRadius: 'var(--radius-lg, 12px)',
              padding: 'var(--space-5, 20px)',
              textDecoration: 'none',
              color: 'inherit',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-2, 8px)',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                {item.label}
              </span>
              <span style={{ fontSize: '24px' }}>{item.icon}</span>
            </div>
            <div style={{ fontSize: '32px', fontWeight: 800, color: item.color }}>
              {item.value}
            </div>
          </Link>
        ))}
      </div>

      {/* Quick shortcuts */}
      <div style={{
        background: 'var(--bg-card, #fff)',
        border: '1px solid var(--border-color, #e2e8f0)',
        borderRadius: 'var(--radius-lg, 12px)',
        padding: 'var(--space-6, 24px)',
      }}>
        <h2 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
          Thao tác nhanh
        </h2>
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <Link
            to={ROUTES.ADMIN_POSTS}
            style={{
              padding: '10px 18px',
              background: 'var(--color-primary, #0284c7)',
              color: '#fff',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '14px'
            }}
          >
            📋 Duyệt bài đăng chờ xử lý
          </Link>
          <Link
            to={ROUTES.ADMIN_USERS}
            style={{
              padding: '10px 18px',
              background: 'var(--bg-secondary, #f1f5f9)',
              color: 'var(--text-primary)',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '14px',
              border: '1px solid var(--border-color, #cbd5e1)'
            }}
          >
            👥 Quản lý người dùng
          </Link>
          <Link
            to={ROUTES.ADMIN_CLAIMS}
            style={{
              padding: '10px 18px',
              background: 'var(--bg-secondary, #f1f5f9)',
              color: 'var(--text-primary)',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '14px',
              border: '1px solid var(--border-color, #cbd5e1)'
            }}
          >
            📬 Kiểm tra yêu cầu Claim
          </Link>
        </div>
      </div>
    </div>
  );
}
