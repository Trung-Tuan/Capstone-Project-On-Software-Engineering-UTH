import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CLOSED_POST_STATUSES,
  POST_STATUS_META,
  ROLE_LABELS,
  ROUTES,
  formatDateTimeVN,
  formatLocationLabel,
} from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import { catalogService, postService } from '@services/clfsService';
import CascadingLocationPicker, {
  type LocationSelection,
} from '@components/common/CascadingLocationPicker/CascadingLocationPicker';
import Modal from '@components/ui/Modal/Modal';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  CalendarIcon,
  CategoryIcon,
  CheckCircleIcon,
  ClockIcon,
  EditIcon,
  EyeOffIcon,
  MapPinIcon,
  ShieldCheckIcon,
  TrashIcon,
  UserIcon,
} from '@components/ui/Icons/Icons';
import type { CategoryInfo, ItemType, LocationInfo, Post } from '@/types';
import styles from './PostDetailPage.module.css';

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [locations, setLocations] = useState<LocationInfo[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([catalogService.getCategories(), catalogService.getLocations()])
      .then(([cats, locs]) => {
        if (active) {
          setCategories(cats);
          setLocations(locs);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  // Modals state
  const [editOpen, setEditOpen] = useState(false);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [resolveStatus, setResolveStatus] = useState<'RESOLVED' | 'CLAIMED'>('RESOLVED');
  const [actionBusy, setActionBusy] = useState(false);

  // Edit form fields
  const [editTitle, setEditTitle] = useState('');
  const [editType, setEditType] = useState<ItemType>('LOST');
  const [editCategoryId, setEditCategoryId] = useState(1);
  const [editLocation, setEditLocation] = useState<LocationSelection>({});
  const [editIncidentDate, setEditIncidentDate] = useState('');
  const [editDescription, setEditDescription] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const numId = Number(id);
        if (!numId || Number.isNaN(numId)) throw { message: 'Mã bài đăng không hợp lệ' };
        const data = await postService.getPostById(numId);
        if (active) {
          setPost(data);
          setActiveImgIdx(0);
        }
      } catch (err) {
        if (active) setError((err as { message?: string })?.message || 'Không tìm thấy bài đăng');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen />;

  if (error || !post) {
    return (
      <div className={`container ${styles.notFound}`}>
        <AlertTriangleIcon size={40} className={styles.notFoundIcon} />
        <h1>{error || 'Không tìm thấy bài đăng'}</h1>
        <p>Bài đăng có thể đã bị tác giả xóa hoặc mã bài đăng không tồn tại (HTTP 404 • Mã 1016).</p>
        <Link to={ROUTES.POSTS} className="btn btn-primary">
          Về danh sách bài đăng
        </Link>
      </div>
    );
  }

  const isLost = post.itemType === 'LOST';
  const isAuthor = Boolean(user && user.userId === post.author.userId);
  const isClosed = CLOSED_POST_STATUSES.includes(post.status);
  const canSubmitClaim = post.itemType === 'FOUND' && post.status === 'APPROVED' && !isAuthor;
  const statusMeta = POST_STATUS_META[post.status];

  const openEditModal = () => {
    setEditTitle(post.title);
    setEditType(post.itemType);
    setEditCategoryId(post.category.categoryId);
    setEditLocation({ locationId: post.location.locationId });
    setEditIncidentDate(post.incidentDate.slice(0, 16));
    setEditDescription(post.description);
    setEditOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!editLocation.locationId) {
      showToast('Vui lòng chọn đủ Tòa nhà, Tầng và Phòng / Vị trí cụ thể', 'warning');
      return;
    }
    setActionBusy(true);
    try {
      const updated = await postService.updatePost(post.postId, {
        title: editTitle,
        itemType: editType,
        categoryId: editCategoryId,
        locationId: editLocation.locationId,
        incidentDate: editIncidentDate.length === 16 ? `${editIncidentDate}:00` : editIncidentDate,
        description: editDescription,
      });
      setPost(updated);
      setEditOpen(false);
      showToast('Đã cập nhật nội dung bài đăng thành công', 'success');
    } catch (err) {
      showToast((err as { message?: string })?.message || 'Cập nhật thất bại', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  const handleMarkResolved = async () => {
    if (!user) return;
    setActionBusy(true);
    try {
      const updated = await postService.updatePostStatusByAuthor(post.postId, resolveStatus);
      setPost(updated);
      setResolveOpen(false);
      showToast(`Đã đổi trạng thái bài đăng thành ${POST_STATUS_META[resolveStatus].label}`, 'success');
    } catch (err) {
      showToast((err as { message?: string })?.message || 'Không thể cập nhật trạng thái', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!user) return;
    setActionBusy(true);
    try {
      await postService.deletePost(post.postId);
      setDeleteOpen(false);
      showToast('Đã xóa bài đăng thành công', 'info');
      navigate(ROUTES.POSTS);
    } catch (err) {
      showToast((err as { message?: string })?.message || 'Xóa bài đăng thất bại', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.topRow}>
        <Link to={ROUTES.POSTS} className="btn btn-ghost btn-sm">
          <ArrowLeftIcon size={16} /> Quay lại danh sách
        </Link>
        <span className="badge badge-expired mono">POST #{post.postId}</span>
      </div>

      {post.status === 'REJECTED' && post.rejectReason && (
        <div className="error-summary" role="alert">
          <div className="error-summary-title">Bài đăng đã bị từ chối kiểm duyệt</div>
          <p style={{ color: 'inherit', fontSize: 'var(--font-size-sm)' }}>
            Lý do từ Ban quản trị: <strong>{post.rejectReason}</strong>
          </p>
        </div>
      )}

      <div className={styles.grid}>
        {/* Left: Gallery + Description */}
        <div className={styles.mainCol}>
          <div className={styles.galleryCard}>
            <div className={styles.mainMedia}>
              {post.imageUrls.length > 0 ? (
                <img
                  src={post.imageUrls[activeImgIdx] ?? post.imageUrls[0]}
                  alt={post.title}
                  className={styles.mainImg}
                />
              ) : (
                <div className={styles.noMedia}>
                  <CategoryIcon icon={post.category.icon} size={44} />
                  <span>Bài đăng không có hình ảnh đính kèm</span>
                </div>
              )}
            </div>

            {post.imageUrls.length > 1 && (
              <div className={styles.thumbRow}>
                {post.imageUrls.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    className={`${styles.thumbBtn} ${idx === activeImgIdx ? styles.thumbActive : ''}`}
                    onClick={() => setActiveImgIdx(idx)}
                    aria-label={`Xem ảnh ${idx + 1}`}
                  >
                    <img src={url} alt="" className={styles.thumbImg} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <section className={styles.detailCard} aria-labelledby="detail-heading">
            <div className={styles.badgesRow}>
              <span className={`badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
                {isLost ? 'Mất đồ (LOST)' : 'Nhặt được (FOUND)'}
              </span>
              <span className={`badge ${statusMeta.badgeClass}`}>{statusMeta.label}</span>
              {post.isStoragePost && (
                <span className="badge badge-teal">
                  <ShieldCheckIcon size={12} /> Lưu kho trường UTH
                </span>
              )}
            </div>

            <h1 id="detail-heading" className={styles.title}>{post.title}</h1>

            <div className={styles.metaGrid}>
              <div className={styles.metaItem}>
                <CategoryIcon icon={post.category.icon} size={18} />
                <div>
                  <span className={styles.metaLabel}>Danh mục</span>
                  <strong className={styles.metaVal}>{post.category.categoryName}</strong>
                </div>
              </div>

              <div className={styles.metaItem}>
                <MapPinIcon size={18} />
                <div>
                  <span className={styles.metaLabel}>Địa điểm tại UTH</span>
                  <strong className={styles.metaVal}>{formatLocationLabel(post.location)}</strong>
                </div>
              </div>

              <div className={styles.metaItem}>
                <CalendarIcon size={18} />
                <div>
                  <span className={styles.metaLabel}>Thời điểm xảy ra</span>
                  <strong className={`${styles.metaVal} tabular-nums`}>
                    {formatDateTimeVN(post.incidentDate)}
                  </strong>
                </div>
              </div>

              <div className={styles.metaItem}>
                <ClockIcon size={18} />
                <div>
                  <span className={styles.metaLabel}>Ngày đăng tin</span>
                  <strong className={`${styles.metaVal} tabular-nums`}>
                    {formatDateTimeVN(post.createdAt)}
                  </strong>
                </div>
              </div>
            </div>

            <div className={styles.descBlock}>
              <h2 className={styles.descHeading}>Mô tả chi tiết</h2>
              <p className={styles.descText}>{post.description}</p>
            </div>

            {post.handoverCode && (
              <div className={styles.storageBox}>
                <ShieldCheckIcon size={18} />
                <div>
                  <strong>Thông tin lưu kho trường:</strong> Mã biên bản{' '}
                  <span className="mono">{post.handoverCode}</span>
                  {post.handoverBy && <> — Người bàn giao: {post.handoverBy}</>}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right: Author Privacy Card + Claim CTA + Author Management Panel */}
        <aside className={styles.sideCol}>
          {/* Author Info with Privacy Masking (SRS BR-PRIV-01) */}
          <div className={styles.sideCard}>
            <h2 className={styles.sideTitle}>Thông tin người đăng</h2>

            <div className={styles.authorRow}>
              <div className={styles.authorAvatar}>
                <UserIcon size={20} />
              </div>
              <div>
                <div className={styles.authorName}>{post.author.fullName}</div>
                <div className={styles.authorSub}>
                  <span className="badge badge-teal">{ROLE_LABELS[post.author.role]}</span>
                  {post.author.studentId && <span className="mono">{post.author.studentId}</span>}
                </div>
              </div>
            </div>

            <div className={styles.privacyBox}>
              <EyeOffIcon size={18} className={styles.privacyIcon} />
              <div>
                <div className={styles.privacyLabel}>Số điện thoại cá nhân</div>
                <div className={styles.privacyValue}>
                  Đã ẩn bảo mật — Chỉ hiển thị khi yêu cầu Claim được chấp nhận (ACCEPTED)
                </div>
              </div>
            </div>

            {/* Claim CTA for FOUND + APPROVED posts (SRS FR-CLM-01) */}
            {canSubmitClaim && (
              <Link
                to={isAuthenticated ? `/claims/${post.postId}` : ROUTES.LOGIN}
                className="btn btn-success btn-lg"
                style={{ width: '100%' }}
                id="btn-submit-claim"
              >
                <ShieldCheckIcon size={18} />
                Tôi là chủ sở hữu / Gửi yêu cầu nhận đồ
              </Link>
            )}

            {post.itemType === 'FOUND' && post.status !== 'APPROVED' && !isAuthor && (
              <div className={styles.closedHint}>
                Bài đăng hiện ở trạng thái <strong>{statusMeta.label}</strong> nên không còn nhận yêu cầu Claim mới.
              </div>
            )}
          </div>

          {/* Author Management Panel (SRS UC-05 & UC-06) */}
          {isAuthor && (
            <div className={styles.sideCard}>
              <h2 className={styles.sideTitle}>Quản lý bài đăng của bạn</h2>

              <div className={styles.authorActions}>
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  disabled={isClosed}
                  onClick={openEditModal}
                  style={{ width: '100%' }}
                >
                  <EditIcon size={16} />
                  Chỉnh sửa nội dung bài đăng
                </button>

                {isClosed && (
                  <p className="form-hint">
                    Bài đăng đã đóng ({statusMeta.label}) nên không thể chỉnh sửa nội dung (BR-POST-04).
                  </p>
                )}

                {post.status !== 'REJECTED' && post.status !== 'EXPIRED' && (
                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={() => setResolveOpen(true)}
                    style={{ width: '100%' }}
                  >
                    <CheckCircleIcon size={16} />
                    Đánh dấu Đã nhận lại (RESOLVED)
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setDeleteOpen(true)}
                  style={{ width: '100%' }}
                >
                  <TrashIcon size={16} />
                  Xóa bài đăng
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Edit Post Modal (UC-05) */}
      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Chỉnh sửa bài đăng"
        subtitle="Chỉ cho phép chỉnh sửa khi bài đăng đang ở trạng thái PENDING hoặc APPROVED"
        maxWidth={600}
      >
        <form id="edit-post-form" className={styles.modalForm} onSubmit={handleSaveEdit}>
          <div className="form-field">
            <label htmlFor="edit-title" className="form-label">Tiêu đề *</label>
            <input
              id="edit-title"
              className="form-input"
              required
              maxLength={255}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
            />
          </div>

          <div className={styles.modalTwoCol}>
            <div className="form-field">
              <label htmlFor="edit-type" className="form-label">Loại tin *</label>
              <select
                id="edit-type"
                className="form-select"
                value={editType}
                onChange={(e) => setEditType(e.target.value as ItemType)}
              >
                <option value="LOST">Mất đồ (LOST)</option>
                <option value="FOUND">Nhặt được (FOUND)</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="edit-cat" className="form-label">Danh mục *</label>
              <select
                id="edit-cat"
                className="form-select"
                value={editCategoryId}
                onChange={(e) => setEditCategoryId(Number(e.target.value))}
              >
                {categories.map((c) => (
                  <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <span className="form-label">Địa điểm *</span>
            <CascadingLocationPicker
              locations={locations}
              mode="select"
              idPrefix="edit-loc"
              required
              value={editLocation}
              onChange={setEditLocation}
            />
          </div>

          <div className="form-field">
            <label htmlFor="edit-date" className="form-label">Thời điểm xảy ra *</label>
            <input
              id="edit-date"
              type="datetime-local"
              className="form-input"
              required
              value={editIncidentDate}
              onChange={(e) => setEditIncidentDate(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="edit-desc" className="form-label">Mô tả chi tiết *</label>
            <textarea
              id="edit-desc"
              className="form-textarea"
              required
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
            />
          </div>

          <div className={styles.modalBtnRow}>
            <button type="button" className="btn btn-secondary" onClick={() => setEditOpen(false)}>
              Hủy
            </button>
            <button type="submit" className="btn btn-primary" disabled={actionBusy}>
              {actionBusy ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Mark Resolved / Claimed Confirmation Modal (UC-06) */}
      <Modal
        isOpen={resolveOpen}
        onClose={() => setResolveOpen(false)}
        title="Đánh dấu Đã nhận lại đồ"
        subtitle="Sau khi đóng, bài đăng sẽ tự động khóa chỉnh sửa nội dung."
        footer={
          <>
            <button type="button" className="btn btn-secondary" autoFocus onClick={() => setResolveOpen(false)}>
              Hủy
            </button>
            <button type="button" className="btn btn-success" disabled={actionBusy} onClick={handleMarkResolved}>
              {actionBusy ? 'Đang cập nhật...' : 'Xác nhận hoàn trả'}
            </button>
          </>
        }
      >
        <div className="form-field">
          <label htmlFor="resolve-status-select" className="form-label">Trạng thái hoàn tất</label>
          <select
            id="resolve-status-select"
            className="form-select"
            value={resolveStatus}
            onChange={(e) => setResolveStatus(e.target.value as 'RESOLVED' | 'CLAIMED')}
          >
            <option value="RESOLVED">RESOLVED — Đã hoàn tất trao trả / Đã tìm thấy đồ</option>
            <option value="CLAIMED">CLAIMED — Đã xác nhận chủ sở hữu, đang hẹn bàn giao</option>
          </select>
        </div>
      </Modal>

      {/* Delete Confirmation Modal (UC-06 - Destructive: Cancel autofocused) */}
      <Modal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Xác nhận xóa bài đăng"
        subtitle="Hành động này sẽ xóa vĩnh viễn bài đăng cùng ảnh đính kèm và không thể hoàn tác."
        footer={
          <>
            <button type="button" className="btn btn-secondary" autoFocus onClick={() => setDeleteOpen(false)}>
              Hủy, giữ lại bài
            </button>
            <button type="button" className="btn btn-danger" disabled={actionBusy} onClick={handleDelete}>
              {actionBusy ? 'Đang xóa...' : 'Xác nhận xóa vĩnh viễn'}
            </button>
          </>
        }
      >
        <p style={{ fontSize: 'var(--font-size-sm)' }}>
          Bạn có chắc chắn muốn xóa bài đăng <strong>&ldquo;{post.title}&rdquo;</strong>?
        </p>
      </Modal>
    </div>
  );
}
