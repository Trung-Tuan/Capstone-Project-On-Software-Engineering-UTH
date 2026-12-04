import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { POST_CATEGORIES, CAMPUS_LOCATIONS, ROUTES } from '@constants/index';
import { postService } from '@services/postService';
import { useAuth } from '@hooks/useAuth';
import type { Post, PostType, Category, Location } from '@types';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';
import styles from './MyPostsPage.module.css';

type FilterTab = 'ALL' | 'LOST' | 'FOUND' | 'RESOLVED';

export default function MyPostsPage() {
  const { user } = useAuth();
  const currentUserId = user?.userId ?? user?.id;

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>('ALL');

  const [backendCategories, setBackendCategories] = useState<Category[]>([]);
  const [backendLocations, setBackendLocations] = useState<Location[]>([]);

  // Modals state
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [deletingPost, setDeletingPost] = useState<Post | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    postService.getCategories().then(setBackendCategories).catch(() => {});
    postService.getLocations().then(setBackendLocations).catch(() => {});
  }, []);

  // Load user posts
  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await postService.getPosts({ size: 100, status: 'ALL' });
      const userPosts = (res.items || []).filter(p => {
        if (!currentUserId) return false;
        const isMatchId = String(p.authorId) === String(currentUserId) ||
          String((p.author as any)?.userId) === String(currentUserId) ||
          String((p.author as any)?.id) === String(currentUserId);
        const authorEmail = (p.author as any)?.email;
        const isMatchEmail = user?.email && authorEmail && authorEmail === user.email;
        return isMatchId || isMatchEmail;
      });
      setPosts(userPosts);
    } catch (err: unknown) {
      const error = err as { message?: string };
      showToast(error.message || 'Không thể tải bài đăng của bạn.');
    } finally {
      setLoading(false);
    }
  }, [currentUserId, user]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  // Toggle resolved status
  const handleToggleResolved = async (post: Post) => {
    setActionLoading(true);
    try {
      const isResolved = post.status === 'RESOLVED' || post.status === 'CLAIMED';
      const newStatus = isResolved ? 'APPROVED' : 'RESOLVED';
      await postService.updatePostStatus(post.id, newStatus as any);
      await loadPosts();
      showToast(
        newStatus === 'RESOLVED'
          ? '🎉 Đã đánh dấu bài viết: ĐÃ NHẬN LẠI!'
          : '🔄 Đã mở lại trạng thái tìm kiếm cho bài viết.'
      );
    } catch (err: unknown) {
      const error = err as { message?: string };
      showToast(error.message || 'Cập nhật trạng thái thất bại.');
    } finally {
      setActionLoading(false);
    }
  };

  // Confirm delete
  const handleConfirmDelete = async () => {
    if (!deletingPost) return;
    setActionLoading(true);
    try {
      await postService.deletePost(deletingPost.id);
      await loadPosts();
      showToast('🗑️ Đã xóa bài đăng thành công.');
      setDeletingPost(null);
    } catch (err: unknown) {
      const error = err as { message?: string };
      showToast(error.message || 'Xóa bài đăng thất bại.');
    } finally {
      setActionLoading(false);
    }
  };

  // Save edit form
  const handleSaveEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPost) return;

    const formData = new FormData(e.currentTarget);
    const categoryVal = formData.get('category') as string;
    const locationVal = formData.get('location') as string;

    let categoryId = backendCategories.find(c =>
      c.categoryName.toLowerCase().includes(categoryVal.toLowerCase()) ||
      String(c.categoryId) === categoryVal
    )?.categoryId || 1;

    let locationId = backendLocations.find(l =>
      l.buildingName.toLowerCase().includes(locationVal.toLowerCase()) ||
      l.roomZone.toLowerCase().includes(locationVal.toLowerCase()) ||
      String(l.locationId) === locationVal
    )?.locationId || 1;

    setActionLoading(true);
    try {
      await postService.updatePost(editingPost.id, {
        title: (formData.get('title') as string).trim(),
        itemType: formData.get('type') as PostType,
        categoryId,
        locationId,
        incidentDate: formData.get('date') as string,
        description: (formData.get('description') as string).trim(),
        imageUrls: editingPost.imageUrls || [],
      });
      await loadPosts();
      showToast('✅ Đã cập nhật bài đăng thành công!');
      setEditingPost(null);
    } catch (err: unknown) {
      const error = err as { message?: string };
      showToast(error.message || 'Cập nhật bài đăng thất bại.');
    } finally {
      setActionLoading(false);
    }
  };

  // Filtered posts
  const filteredPosts = posts.filter(post => {
    const isResolved = post.status === 'RESOLVED' || post.status === 'CLAIMED';
    if (activeTab === 'ALL') return true;
    if (activeTab === 'RESOLVED') return isResolved;
    if (activeTab === 'LOST') return post.type === 'LOST' && !isResolved;
    if (activeTab === 'FOUND') return post.type === 'FOUND' && !isResolved;
    return true;
  });

  const countAll = posts.length;
  const countLost = posts.filter(p => p.type === 'LOST' && p.status !== 'RESOLVED' && p.status !== 'CLAIMED').length;
  const countFound = posts.filter(p => p.type === 'FOUND' && p.status !== 'RESOLVED' && p.status !== 'CLAIMED').length;
  const countResolved = posts.filter(p => p.status === 'RESOLVED' || p.status === 'CLAIMED').length;

  return (
    <div className={styles.page}>
      {/* ── Header ─────────────────────────────────────────── */}
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h1>Bài đăng của tôi</h1>
          <p>Quản lý các tin tìm đồ và nhặt được đồ bạn đã đăng tải</p>
        </div>

        <Link to={ROUTES.POST_NEW} className={styles.btnNewPost} id="btn-create-from-myposts">
          <span>➕</span>
          <span>Đăng tin mới</span>
        </Link>
      </div>

      {/* ── Filter Tabs ─────────────────────────────────────── */}
      <div className={styles.tabsRow} role="tablist">
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === 'ALL' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('ALL')}
        >
          <span>Tất cả</span>
          <span className={styles.tabBadge}>{countAll}</span>
        </button>

        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === 'LOST' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('LOST')}
        >
          <span>🚨 Mất đồ</span>
          <span className={styles.tabBadge}>{countLost}</span>
        </button>

        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === 'FOUND' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('FOUND')}
        >
          <span>🎁 Nhặt được</span>
          <span className={styles.tabBadge}>{countFound}</span>
        </button>

        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === 'RESOLVED' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('RESOLVED')}
        >
          <span>🔵 Đã nhận lại</span>
          <span className={styles.tabBadge}>{countResolved}</span>
        </button>
      </div>

      {/* ── Posts Content ───────────────────────────────────── */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-16)' }}>
          <LoadingSpinner />
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className={styles.emptyCard}>
          <div className={styles.emptyIcon}>📝</div>
          <h2 className={styles.emptyTitle}>Chưa có bài đăng nào</h2>
          <p className={styles.emptyDesc}>
            {activeTab === 'ALL'
              ? 'Bạn chưa đăng tải bài viết nào trên hệ thống Lost & Found UTH.'
              : 'Không có bài đăng nào phù hợp với bộ lọc hiện tại.'}
          </p>
          <Link to={ROUTES.POST_NEW} className={styles.btnNewPostEmpty}>
            🚀 Đăng tin ngay
          </Link>
        </div>
      ) : (
        <div className={styles.postsList}>
          {filteredPosts.map(post => {
            const isLost = post.type === 'LOST';
            const isResolved = post.status === 'RESOLVED' || post.status === 'CLAIMED';
            const hasImages = post.imageUrls && post.imageUrls.length > 0;

            const categoryLabel = typeof post.category === 'object' && post.category !== null
              ? (post.category as any).categoryName
              : (POST_CATEGORIES.find(c => c.value === post.category)?.label || post.category);

            const locationLabel = typeof post.location === 'object' && post.location !== null
              ? `${(post.location as any).roomZone || ''} ${(post.location as any).buildingName || ''}`.trim()
              : (CAMPUS_LOCATIONS.find(l => l.value === post.location)?.label || post.location);

            return (
              <div key={post.id} className={styles.postCard} id={`my-post-${post.id}`}>
                <div className={styles.postCardLeft}>
                  {hasImages ? (
                    <img
                      src={post.imageUrls![0]}
                      alt={post.title}
                      className={styles.postImg}
                    />
                  ) : (
                    <div className={styles.postImgPlaceholder}>
                      <span>{isLost ? '🔍' : '🎁'}</span>
                    </div>
                  )}

                  <div className={styles.postInfo}>
                    <div className={styles.postMetaRow}>
                      <span className={isLost ? styles.badgeLost : styles.badgeFound}>
                        {isLost ? '🚨 Mất đồ' : '🎁 Nhặt được'}
                      </span>

                      {isResolved ? (
                        <span className={styles.badgeResolved}>🔵 Đã nhận lại</span>
                      ) : (
                        <span className={styles.badgeActive}>🟢 Đang tìm kiếm</span>
                      )}

                      <span className={styles.postCategory}>📁 {categoryLabel}</span>
                    </div>

                    <Link to={`/posts/${post.id}`} className={styles.postTitle}>
                      {post.title}
                    </Link>

                    <div className={styles.postFooterMeta}>
                      <span>📍 {locationLabel}</span>
                      <span>•</span>
                      <span>📅 {post.date}</span>
                    </div>
                  </div>
                </div>

                <div className={styles.postActions}>
                  <button
                    type="button"
                    className={isResolved ? styles.btnReopen : styles.btnResolved}
                    onClick={() => handleToggleResolved(post)}
                    disabled={actionLoading}
                    title={isResolved ? 'Mở lại tin tìm kiếm' : 'Đánh dấu đã tìm thấy / nhận lại'}
                  >
                    {isResolved ? '🔄 Mở lại' : '✓ Đã nhận lại'}
                  </button>

                  <button
                    type="button"
                    className={styles.btnEdit}
                    onClick={() => setEditingPost(post)}
                    disabled={actionLoading}
                    title="Chỉnh sửa bài viết"
                  >
                    ✏️ Sửa
                  </button>

                  <button
                    type="button"
                    className={styles.btnDelete}
                    onClick={() => setDeletingPost(post)}
                    disabled={actionLoading}
                    title="Xóa bài viết"
                  >
                    🗑️ Xóa
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── MODAL CHỈNH SỬA BÀI ĐĂNG ───────────────────────── */}
      {editingPost && (
        <div
          className={styles.modalOverlay}
          onClick={() => setEditingPost(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className={styles.modalCard} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Chỉnh sửa bài đăng</h2>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setEditingPost(null)}
                aria-label="Đóng"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className={styles.editForm}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Loại bài đăng *</label>
                <select name="type" className={styles.select} defaultValue={editingPost.type}>
                  <option value="LOST">🚨 Mất đồ</option>
                  <option value="FOUND">🎁 Nhặt được</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Tên đồ vật *</label>
                <input
                  name="title"
                  type="text"
                  className={styles.input}
                  defaultValue={editingPost.title}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Danh mục đồ vật *</label>
                <select
                  name="category"
                  className={styles.select}
                  defaultValue={
                    typeof editingPost.category === 'object' && editingPost.category !== null
                      ? (editingPost.category as any).categoryName
                      : editingPost.category
                  }
                  required
                >
                  {POST_CATEGORIES.map(c => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Vị trí tại trường *</label>
                <select
                  name="location"
                  className={styles.select}
                  defaultValue={
                    typeof editingPost.location === 'object' && editingPost.location !== null
                      ? `${(editingPost.location as any).roomZone || ''} ${(editingPost.location as any).buildingName || ''}`.trim()
                      : editingPost.location
                  }
                  required
                >
                  {CAMPUS_LOCATIONS.map(l => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Ngày xảy ra *</label>
                <input
                  name="date"
                  type="date"
                  className={styles.input}
                  defaultValue={editingPost.date}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Mô tả chi tiết</label>
                <textarea
                  name="description"
                  rows={4}
                  className={styles.textarea}
                  defaultValue={editingPost.description}
                />
              </div>

              <div style={{ fontSize: '11px', color: '#b45309', background: '#fef3c7', padding: '8px 12px', borderRadius: '6px' }}>
                🛡️ <strong>Lưu ý bảo mật:</strong> Không cập nhật các thông tin nhạy cảm như số CCCD, mã thẻ ngân hàng vào nội dung mô tả.
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.btnCancel}
                  onClick={() => setEditingPost(null)}
                  disabled={actionLoading}
                >
                  Hủy
                </button>
                <button type="submit" className={styles.btnSave} disabled={actionLoading}>
                  {actionLoading ? 'Đang lưu…' : '💾 Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL XÁC NHẬN XÓA BÀI VIẾT ─────────────────────── */}
      {deletingPost && (
        <div
          className={styles.modalOverlay}
          onClick={() => setDeletingPost(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className={`${styles.modalCard} ${styles.deleteConfirmCard}`}
            onClick={e => e.stopPropagation()}
          >
            <div className={styles.deleteConfirmIcon}>⚠️</div>
            <h2 className={styles.deleteConfirmTitle}>Xác nhận xóa bài đăng?</h2>
            <p className={styles.deleteConfirmText}>
              Bạn có chắc chắn muốn xóa bài viết{' '}
              <span className={styles.deleteTargetName}>"{deletingPost.title}"</span>?
              <br />
              Hành động này <strong>không thể hoàn tác</strong>. Mọi thông tin liên quan sẽ bị xóa khỏi hệ thống.
            </p>

            <div className={styles.deleteActionsRow}>
              <button
                type="button"
                className={styles.btnCancel}
                onClick={() => setDeletingPost(null)}
                disabled={actionLoading}
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                className={styles.btnConfirmDelete}
                onClick={handleConfirmDelete}
                disabled={actionLoading}
                id="btn-confirm-delete"
              >
                {actionLoading ? 'Đang xóa…' : '🗑️ Xóa vĩnh viễn'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast Notification ─────────────────────────────── */}
      {toastMsg && (
        <div className={styles.toastNotice} role="alert">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
