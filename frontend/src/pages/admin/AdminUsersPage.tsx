import { useState, useEffect, useCallback } from 'react';
import { adminService } from '@services/adminService';
import type { User } from '@types';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await adminService.getAllUsers(0, 50);
      setUsers(res.items || (res as any) || []);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setErrorMsg(error.message || 'Không thể tải danh sách người dùng.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleStatus = async (user: User) => {
    const userId = user.userId ?? (user as any).id;
    if (!userId) return;

    const newStatus = user.status === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
    setActionLoading(true);
    try {
      await adminService.updateUserStatus(Number(userId), { status: newStatus as any });
      showToast(`Đã ${newStatus === 'BANNED' ? 'khóa' : 'mở khóa'} tài khoản ${user.fullName || user.email}!`);
      await loadUsers();
    } catch (err: unknown) {
      const error = err as { message?: string };
      showToast(`⚠️ Lỗi: ${error.message || 'Thao tác thất bại.'}`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginBottom: 'var(--space-1)' }}>
          Quản lý người dùng
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
          Danh sách sinh viên, cán bộ và ban quản trị hệ thống Lost &amp; Found UTH
        </p>
      </div>

      {toastMsg && (
        <div style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          background: '#0f172a',
          color: '#fff',
          padding: '12px 20px',
          borderRadius: '8px',
          zIndex: 9999,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
        }}>
          {toastMsg}
        </div>
      )}

      {errorMsg && (
        <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px' }}>
          ⚠️ {errorMsg}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-16)' }}>
          <LoadingSpinner />
        </div>
      ) : users.length === 0 ? (
        <div style={{
          background: 'var(--bg-card, #fff)',
          border: '1px dashed var(--border-color, #cbd5e1)',
          borderRadius: '12px',
          padding: '48px 24px',
          textAlign: 'center',
          color: 'var(--text-secondary)'
        }}>
          Không có người dùng nào được tìm thấy.
        </div>
      ) : (
        <div style={{
          background: 'var(--bg-card, #fff)',
          border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px',
          overflow: 'hidden'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary, #f8fafc)', borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Họ và tên</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Email</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>MSSV</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Vai trò</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Trạng thái</th>
                <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => {
                const isBanned = (u.status as string) === 'BANNED' || (u.status as string) === 'LOCKED';
                return (
                  <tr key={u.userId || (u as any).id} style={{ borderBottom: '1px solid var(--border-color, #f1f5f9)' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {u.avatarUrl ? (
                          <img src={u.avatarUrl} alt="" style={{ width: '28px', height: '28px', borderRadius: '50%' }} />
                        ) : (
                          <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>
                            {(u.fullName || u.email || 'U').charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span>{u.fullName || (u as any).name || 'Chưa đặt tên'}</span>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>
                      {u.email}
                    </td>
                    <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>
                      {u.studentId || '-'}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 600,
                        background: u.role === 'ADMIN' ? '#dbeafe' : '#f1f5f9',
                        color: u.role === 'ADMIN' ? '#1d4ed8' : '#475569'
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 600,
                        background: isBanned ? '#fee2e2' : '#dcfce7',
                        color: isBanned ? '#b91c1c' : '#15803d'
                      }}>
                        {isBanned ? 'Đã khóa' : 'Hoạt động'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      {u.role !== 'ADMIN' && (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          disabled={actionLoading}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '4px',
                            border: '1px solid',
                            borderColor: isBanned ? '#10b981' : '#ef4444',
                            background: isBanned ? '#f0fdf4' : '#fef2f2',
                            color: isBanned ? '#15803d' : '#b91c1c',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          {isBanned ? 'Mở khóa' : 'Khóa TK'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
