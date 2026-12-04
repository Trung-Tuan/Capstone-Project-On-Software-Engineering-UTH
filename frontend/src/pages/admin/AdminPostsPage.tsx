import { useState, useEffect, useCallback } from 'react';
import { adminService } from '@services/adminService';
import { postService } from '@services/postService';
import type { Post } from '@types';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';

export default function AdminPostsPage() {
  const [tab, setTab] = useState<'PENDING' | 'ALL'>('PENDING');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Reject modal
  const [rejectPost, setRejectPost] = useState<Post | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      if (tab === 'PENDING') {
        const res = await adminService.getPendingPosts();
        setPosts((res as any).items || res || []);
      } else {
        const res = await postService.getPosts({ status: 'ALL', size: 50 });
        setPosts(res.items || []);
      }
    } catch (err: unknown) {
      const error = err as { message?: string };
      setErrorMsg(error.message || 'Không thể tải danh sách bài viết.');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleApprove = async (post: Post) => {
    setActionLoading(true);
    try {
      await adminService.moderatePost(Number(post.id), { action: 'APPROVE' });
      showToast(`✅ Đã phê duyệt bài "${post.title}" thành công!`);
      await loadData();
    } catch (err: unknown) {
      const error = err as { message?: string };
      showToast(`⚠️ Lỗi: ${error.message || 'Không thể duyệt bài.'}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectPost) return;
    setActionLoading(true);
    try {
      await adminService.moderatePost(Number(rejectPost.id), {
        action: 'REJECT',
        reason: rejectReason.trim() || undefined,
      });
      showToast(`🚫 Đã từ chối bài "${rejectPost.title}".`);
      setRejectPost(null);
      setRejectReason('');
      await loadData();
    } catch (err: unknown) {
      const error = err as { message?: string };
      showToast(`⚠️ Lỗi: ${error.message || 'Không thể từ chối bài.'}`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginBottom: 'var(--space-1)' }}>
          Quản lý bài đăng &amp; Kiểm duyệt
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
          Phê duyệt nội dung, hình ảnh và kiểm tra các vi phạm an toàn thông tin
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

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <button
          type="button"
          onClick={() => setTab('PENDING')}
          style={{
            padding: '8px 16px',
            borderRadius: '6px',
            border: 'none',
            background: tab === 'PENDING' ? 'var(--color-primary, #0284c7)' : 'var(--bg-secondary, #e2e8f0)',
            color: tab === 'PENDING' ? '#fff' : 'var(--text-primary)',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          ⏳ Đang chờ duyệt
        </button>
        <button
          type="button"
          onClick={() => setTab('ALL')}
          style={{
            padding: '8px 16px',
            borderRadius: '6px',
            border: 'none',
            background: tab === 'ALL' ? 'var(--color-primary, #0284c7)' : 'var(--bg-secondary, #e2e8f0)',
            color: tab === 'ALL' ? '#fff' : 'var(--text-primary)',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          📋 Tất cả bài đăng
        </button>
      </div>

      {errorMsg && (
        <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px' }}>
          ⚠️ {errorMsg}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-16)' }}>
          <LoadingSpinner />
        </div>
      ) : posts.length === 0 ? (
        <div style={{
          background: 'var(--bg-card, #fff)',
          border: '1px dashed var(--border-color, #cbd5e1)',
          borderRadius: '12px',
          padding: '48px 24px',
          textAlign: 'center',
          color: 'var(--text-secondary)'
        }}>
          {tab === 'PENDING'
            ? '🎉 Hiện tại không có bài đăng nào đang chờ duyệt!'
            : 'Chưa có bài đăng nào trong hệ thống.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {posts.map(post => {
            const hasImages = post.imageUrls && post.imageUrls.length > 0;
            const isPending = post.status === 'PENDING';

            return (
              <div
                key={post.id}
                style={{
                  background: 'var(--bg-card, #fff)',
                  border: '1px solid var(--border-color, #e2e8f0)',
                  borderRadius: '12px',
                  padding: '20px',
                  display: 'flex',
                  gap: '20px',
                  alignItems: 'flex-start'
                }}
              >
                {/* Thumbnail */}
                <div style={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  background: 'var(--bg-secondary, #f1f5f9)',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '32px'
                }}>
                  {hasImages ? (
                    <img src={post.imageUrls![0]} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span>{post.type === 'LOST' ? '🚨' : '🎁'}</span>
                  )}
                </div>

                {/* Details */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 700,
                      background: post.type === 'LOST' ? '#fee2e2' : '#dcfce7',
                      color: post.type === 'LOST' ? '#b91c1c' : '#15803d',
                    }}>
                      {post.type === 'LOST' ? 'MẤT ĐỒ' : 'NHẶT ĐƯỢC'}
                    </span>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 600,
                      background: '#f1f5f9',
                      color: '#475569'
                    }}>
                      Trạng thái: {post.status}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>
                    {post.title}
                  </h3>

                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px', lineHeight: 1.5 }}>
                    {post.description}
                  </p>

                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', gap: '16px' }}>
                    <span>📍 {typeof post.location === 'object' && post.location !== null ? (post.location as any).buildingName : post.location}</span>
                    <span>👤 Người đăng: {(post.author as any)?.fullName || (post.author as any)?.name || 'Thành viên UTH'}</span>
                    <span>📅 {post.date}</span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
                  {isPending && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleApprove(post)}
                        disabled={actionLoading}
                        style={{
                          background: '#10b981',
                          color: '#fff',
                          border: 'none',
                          padding: '8px 16px',
                          borderRadius: '6px',
                          fontWeight: 600,
                          fontSize: '13px',
                          cursor: 'pointer'
                        }}
                      >
                        ✓ Duyệt bài
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectPost(post)}
                        disabled={actionLoading}
                        style={{
                          background: '#ef4444',
                          color: '#fff',
                          border: 'none',
                          padding: '8px 16px',
                          borderRadius: '6px',
                          fontWeight: 600,
                          fontSize: '13px',
                          cursor: 'pointer'
                        }}
                      >
                        ✕ Từ chối
                      </button>
                    </>
                  )}
                  <a
                    href={`/posts/${post.id}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      background: 'var(--bg-secondary, #f1f5f9)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-color, #cbd5e1)',
                      padding: '8px 16px',
                      borderRadius: '6px',
                      fontWeight: 600,
                      fontSize: '13px',
                      textAlign: 'center',
                      textDecoration: 'none'
                    }}
                  >
                    Xem chi tiết ↗
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reject Modal */}
      {rejectPost && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <form
            onSubmit={handleRejectSubmit}
            style={{
              background: '#fff',
              padding: '24px',
              borderRadius: '12px',
              maxWidth: '480px',
              width: '90%',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}
          >
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>
              Từ chối bài đăng "{rejectPost.title}"
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b' }}>
              Vui lòng nhập lý do từ chối (ví dụ: ảnh lộ thông tin cá nhân CCCD, thông tin không phù hợp, tin trùng lặp...):
            </p>
            <textarea
              rows={4}
              required
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="Nhập lý do từ chối..."
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                fontSize: '14px',
                fontFamily: 'inherit'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setRejectPost(null)}
                disabled={actionLoading}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  cursor: 'pointer'
                }}
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={actionLoading || !rejectReason.trim()}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  background: '#ef4444',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {actionLoading ? 'Đang gửi…' : 'Xác nhận từ chối'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
