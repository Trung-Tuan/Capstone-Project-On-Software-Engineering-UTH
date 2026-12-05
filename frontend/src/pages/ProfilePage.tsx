import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { POST_STATUS_META, ROLE_LABELS, ROUTES, formatDateVN } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import { postService } from '@services/clfsService';
import Modal from '@components/ui/Modal/Modal';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';
import {
  EditIcon,
  MailIcon,
  PhoneIcon,
  PlusIcon,
  ShieldCheckIcon,
  UserIcon,
} from '@components/ui/Icons/Icons';
import type { Post, PostStatus } from '@/types';
import styles from './ProfilePage.module.css';

export default function ProfilePage() {
  const { user, isAuthenticated, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | PostStatus>('ALL');
  const [loading, setLoading] = useState(true);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [fullNameInput, setFullNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const myPosts = await postService.getMyPosts();
        if (active) setPosts(myPosts);
      } catch (err) {
        if (active) {
          showToast((err as { message?: string })?.message || 'Không thể tải bài đăng cá nhân', 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [user, showToast]);

  if (!isAuthenticated || !user) return <Navigate to={ROUTES.LOGIN} replace />;

  const openProfileModal = () => {
    setFullNameInput(user.fullName);
    setPhoneInput(user.phoneNumber ?? '');
    setEditProfileOpen(true);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        fullName: fullNameInput.trim() || user.fullName,
        phoneNumber: phoneInput.trim(),
      });
      showToast('Đã lưu thông tin hồ sơ vào cơ sở dữ liệu', 'success');
      setEditProfileOpen(false);
    } catch (err) {
      showToast((err as { message?: string })?.message || 'Không thể cập nhật hồ sơ', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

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
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={openProfileModal}>
            <EditIcon size={16} /> Cập nhật SĐT
          </button>
          <Link to={ROUTES.POST_NEW} className="btn btn-primary">
            <PlusIcon size={17} /> Đăng tin mới
          </Link>
        </div>
      </section>

      <Modal
        isOpen={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        title="Cập nhật hồ sơ cá nhân"
        subtitle="Số điện thoại được ẩn công khai và chỉ mở khóa khi yêu cầu Claim được chấp nhận (ACCEPTED)"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEditProfileOpen(false)}>
              Hủy
            </button>
            <button type="submit" form="edit-profile-form" className="btn btn-primary" disabled={savingProfile}>
              {savingProfile ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </>
        }
      >
        <form id="edit-profile-form" onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-field">
            <label htmlFor="profile-fullname" className="form-label">Họ và tên</label>
            <input
              id="profile-fullname"
              type="text"
              className="form-input"
              value={fullNameInput}
              onChange={(e) => setFullNameInput(e.target.value)}
              maxLength={150}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="profile-phone" className="form-label">Số điện thoại liên hệ</label>
            <input
              id="profile-phone"
              type="tel"
              className="form-input"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="VD: 0901234567"
              maxLength={20}
            />
          </div>
        </form>
      </Modal>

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
