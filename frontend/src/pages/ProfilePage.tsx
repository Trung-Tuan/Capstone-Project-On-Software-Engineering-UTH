import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { POST_STATUS_META, ROLE_LABELS, ROUTES, formatDateVN } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { postService } from '@services/clfsService';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';
import {
  MailIcon,
  PhoneIcon,
  PlusIcon,
  ShieldCheckIcon,
  UserIcon,
} from '@components/ui/Icons/Icons';
import type { Post, PostStatus } from '@/types';
import styles from './ProfilePage.module.css';

export default function ProfilePage() {
  const { user, isAuthenticated } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | PostStatus>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const myPosts = await postService.getMyPosts(user!.userId);
        if (active) setPosts(myPosts);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [user]);

  if (!isAuthenticated || !user) return <Navigate to={ROUTES.LOGIN} replace />;

  const visiblePosts =
    statusFilter === 'ALL' ? posts : posts.filter((p) => p.status === statusFilter);

  return (
    <div className={`container ${styles.page}`}>
      {/* Profile Identity Card */}
      <section className={styles.profileCard} aria-label="Thông tin tài khoản cá nhân">
        <div className={styles.avatar}>
          <UserIcon size={28} />
        </div>
        <div className={styles.identity}>
          <div className={styles.nameRow}>
            <h1 className={styles.name}>{user.fullName}</h1>
            <span className="badge badge-teal">{ROLE_LABELS[user.role]}</span>
            <span className={`badge ${user.status === 'ACTIVE' ? 'badge-found' : 'badge-rejected'}`}>
              {user.status}
            </span>
          </div>
          <div className={styles.metaRow}>
            <span><MailIcon size={14} /> {user.email}</span>
            {user.studentId && (
              <span><ShieldCheckIcon size={14} /> Mã SV/CB: <strong className="mono">{user.studentId}</strong></span>
            )}
            <span><PhoneIcon size={14} /> SĐT cá nhân: <strong className="mono">{user.phoneNumber || 'Chưa cập nhật'}</strong> (ẩn công khai)</span>
          </div>
        </div>
        <Link to={ROUTES.POST_NEW} className="btn btn-primary">
          <PlusIcon size={17} /> Đăng tin mới
        </Link>
      </section>

      {/* Personal Posts Management */}
      <section className={styles.postsSection} aria-labelledby="my-posts-title">
        <div className={styles.sectionHeader}>
          <h2 id="my-posts-title" className={styles.sectionTitle}>
            Bài đăng của tôi ({posts.length})
          </h2>

          <div className={styles.filterPills}>
            {(['ALL', 'PENDING', 'APPROVED', 'CLAIMED', 'RESOLVED', 'REJECTED'] as const).map((st) => (
              <button
                key={st}
                type="button"
                className={`${styles.pill} ${statusFilter === st ? styles.pillActive : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st === 'ALL' ? 'Tất cả' : POST_STATUS_META[st].label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : visiblePosts.length === 0 ? (
          <div className={styles.empty}>
            <p>Không có bài đăng nào trong trạng thái này.</p>
          </div>
        ) : (
          <div className="table-wrapper" tabIndex={0} role="region" aria-labelledby="my-posts-title">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Bài đăng</th>
                  <th>Loại</th>
                  <th>Trạng thái</th>
                  <th>Ngày sự việc</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {visiblePosts.map((post) => (
                  <tr key={post.postId}>
                    <th data-label="Bài đăng">
                      <Link to={`/posts/${post.postId}`} style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                        {post.title}
                      </Link>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {post.category.categoryName} • {post.location.buildingName} — {post.location.roomZone}
                      </div>
                    </th>
                    <td data-label="Loại">
                      <span className={`badge ${post.itemType === 'LOST' ? 'badge-lost' : 'badge-found'}`}>
                        {post.itemType === 'LOST' ? 'Mất đồ' : 'Nhặt được'}
                      </span>
                    </td>
                    <td data-label="Trạng thái">
                      <span className={`badge ${POST_STATUS_META[post.status].badgeClass}`}>
                        {POST_STATUS_META[post.status].label}
                      </span>
                    </td>
                    <td data-label="Ngày sự việc" className="tabular-nums">
                      {formatDateVN(post.incidentDate)}
                    </td>
                    <td data-label="Thao tác">
                      <Link to={`/posts/${post.postId}`} className="btn btn-secondary btn-sm">
                        Chi tiết / Sửa / Đóng
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
