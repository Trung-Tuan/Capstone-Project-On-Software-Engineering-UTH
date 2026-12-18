import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import uthLogo from '@assets/uth-logo.png';
import {
  POST_STATUS_META,
  ROLE_LABELS,
  formatDateTimeVN,
  formatDateVN,
  formatLocationLabel,
} from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import { adminService, catalogService, imageService, postService } from '@services/clfsService';
import type { CategoryInfo, LocationInfo, Post } from '@/types';
import CascadingLocationPicker, {
  type LocationSelection,
} from '@components/common/CascadingLocationPicker/CascadingLocationPicker';
import Modal from '@components/ui/Modal/Modal';
import {
  AlertTriangleIcon,
  BuildingIcon,
  CheckCircleIcon,
  ClipboardListIcon,
  ImageIcon,
  PlusIcon,
  PrinterIcon,
  SearchIcon,
  UploadIcon,
  XCircleIcon,
} from '@components/ui/Icons/Icons';
import styles from './AdminPostsPage.module.css';

type AdminTab = 'PENDING' | 'STORAGE' | 'ALL';

const REJECT_PRESETS = [
  'Ảnh chụp chưa che số CCCD / thông tin thẻ ngân hàng (vi phạm bảo mật)',
  'Nội dung spam, quảng cáo hoặc không liên quan đến đồ thất lạc UTH',
  'Ngôn từ thiếu chuẩn mực hoặc mô tả không rõ ràng',
  'Bài đăng trùng lặp với tin đã tồn tại trên hệ thống',
];

function todayDateInput(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function AdminPostsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('PENDING');
  const [query, setQuery] = useState('');

  // Reject Modal state (BR-ADM-01)
  const [rejectTarget, setRejectTarget] = useState<Post | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);

  // Storage Intake Modal state (UC-10)
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [locations, setLocations] = useState<LocationInfo[]>([]);
  const [storageOpen, setStorageOpen] = useState(false);
  const [stTitle, setStTitle] = useState('');
  const [stCategoryId, setStCategoryId] = useState<number>(1);
  const [stLocation, setStLocation] = useState<LocationSelection>({});
  const [stDate, setStDate] = useState(todayDateInput());
  const [stHandoverBy, setStHandoverBy] = useState('');
  const [stDescription, setStDescription] = useState('');
  const [stImages, setStImages] = useState<string[]>([]);
  const [stUploading, setStUploading] = useState(false);
  const [stError, setStError] = useState('');

  // Printable Receipt Modal state
  const [receiptPost, setReceiptPost] = useState<Post | null>(null);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const list = await adminService.getAllPostsForModeration();
      setPosts(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPosts();
    Promise.all([catalogService.getCategories(), catalogService.getLocations()])
      .then(([cats, locs]) => {
        setCategories(cats);
        setLocations(locs);
        if (cats.length > 0) setStCategoryId(cats[0].categoryId);
        const securityOffice = locs.find(
          (l) =>
            l.roomZone.toLowerCase().includes('bảo vệ') ||
            l.roomZone.toLowerCase().includes('ctsv') ||
            l.roomZone.toLowerCase().includes('đoàn'),
        );
        if (securityOffice) setStLocation({ locationId: securityOffice.locationId });
        else if (locs.length > 0) setStLocation({ locationId: locs[0].locationId });
      })
      .catch((err) => {
        showToast((err as { message?: string })?.message || 'Không thể tải danh mục/địa điểm từ CSDL', 'error');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(
    () => ({
      PENDING: posts.filter((p) => p.status === 'PENDING').length,
      STORAGE: posts.filter((p) => Boolean(p.isStoragePost)).length,
      ALL: posts.length,
    }),
    [posts],
  );

  const visiblePosts = useMemo(() => {
    let list = posts;
    if (activeTab === 'PENDING') list = list.filter((p) => p.status === 'PENDING');
    if (activeTab === 'STORAGE') list = list.filter((p) => Boolean(p.isStoragePost));

    const kw = query.trim().toLowerCase();
    if (kw) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(kw) ||
          p.author.fullName.toLowerCase().includes(kw) ||
          p.author.email.toLowerCase().includes(kw) ||
          (p.author.studentId ?? '').toLowerCase().includes(kw) ||
          formatLocationLabel(p.location).toLowerCase().includes(kw) ||
          (p.handoverCode ?? '').toLowerCase().includes(kw),
      );
    }
    return list;
  }, [posts, activeTab, query]);

  const handleApprove = async (post: Post) => {
    if (!user) return;
    setSubmittingAction(true);
    try {
      await adminService.moderatePost(post.postId, 'APPROVED');
      showToast(`Đã duyệt hiển thị bài đăng #${post.postId}`, 'success');
      await loadPosts();
    } catch (err) {
      showToast((err as { message?: string })?.message || 'Không thể duyệt bài đăng', 'error');
    } finally {
      setSubmittingAction(false);
    }
  };

  const openRejectModal = (post: Post) => {
    setRejectTarget(post);
    setRejectReason('');
    setRejectError('');
  };

  const handleConfirmReject = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !rejectTarget) return;
    if (!rejectReason.trim()) {
      setRejectError('Vui lòng nhập lý do từ chối duyệt bài để thông báo cho sinh viên (BR-ADM-01).');
      return;
    }
    setSubmittingAction(true);
    try {
      await adminService.moderatePost(rejectTarget.postId, 'REJECTED', rejectReason.trim());
      showToast(`Đã từ chối bài đăng #${rejectTarget.postId}`, 'warning');
      setRejectTarget(null);
      await loadPosts();
    } catch (err) {
      setRejectError((err as { message?: string })?.message || 'Không thể từ chối bài đăng');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleStorageImageSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const arr = Array.from(files);
    const errMsg = imageService.validateFiles(arr, stImages.length);
    if (errMsg) {
      setStError(errMsg);
      return;
    }
    setStError('');
    setStUploading(true);
    try {
      const uploaded = await imageService.uploadImages(arr);
      setStImages((prev) => [...prev, ...uploaded.map((u) => u.imageUrl)]);
    } catch (err) {
      setStError((err as { message?: string })?.message || 'Tải ảnh thất bại');
    } finally {
      setStUploading(false);
    }
  };

  const resetStorageForm = () => {
    setStTitle('');
    setStDate(todayDateInput());
    setStHandoverBy('');
    setStDescription('');
    setStImages([]);
    setStError('');
  };

  const handleCreateStoragePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (stTitle.trim().length < 5) {
      setStError('Tiêu đề đồ vật cần tối thiểu 5 ký tự.');
      return;
    }
    if (!stLocation.locationId) {
      setStError('Vui lòng chọn đầy đủ Tòa nhà, Tầng và Vị trí lưu kho / tiếp nhận cụ thể.');
      return;
    }
    if (!stHandoverBy.trim()) {
      setStError('Vui lòng nhập Họ tên / MSSV người giao nộp để lập biên bản lưu kho.');
      return;
    }
    if (stDescription.trim().length < 10) {
      setStError('Vui lòng mô tả hiện trạng và đặc điểm nhận dạng (tối thiểu 10 ký tự).');
      return;
    }

    setSubmittingAction(true);
    setStError('');
    try {
      const created = await postService.createPost({
        title: stTitle.trim(),
        itemType: 'FOUND',
        categoryId: stCategoryId,
        locationId: stLocation.locationId,
        incidentDate: `${stDate}T09:00:00`,
        description: stDescription.trim(),
        handoverBy: stHandoverBy.trim(),
        imageUrls: stImages,
      });
      showToast(`Đã đăng tin lưu kho ${created.handoverCode || `#${created.postId}`} (Tự động duyệt)`, 'success');
      setStorageOpen(false);
      resetStorageForm();
      await loadPosts();
      setActiveTab('STORAGE');
      setReceiptPost(created);
    } catch (err) {
      setStError((err as { message?: string })?.message || 'Không thể tạo tin lưu kho');
    } finally {
      setSubmittingAction(false);
    }
  };

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>
            <ClipboardListIcon size={15} />
            Kiểm duyệt nội dung &amp; Quản lý Kho đồ trường
          </span>
          <h1 className={styles.title}>Kiểm duyệt tin &amp; Lưu kho UTH</h1>
          <p className={styles.subtitle}>
            Duyệt hoặc từ chối tin từ sinh viên (UC-09) và tiếp nhận vật phẩm lưu kho lập biên bản
            tại Phòng Bảo vệ / Phòng CTSV (UC-10).
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            resetStorageForm();
            setStorageOpen(true);
          }}
        >
          <PlusIcon size={18} />
          <span>Tạo tin Lưu kho &amp; Lập biên bản</span>
        </button>
      </header>

      {/* Tabs + Search */}
      <div className={styles.toolbar}>
        <div className={styles.tabs} role="tablist" aria-label="Bộ lọc hàng đợi bài đăng">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'PENDING'}
            className={`${styles.tabBtn} ${activeTab === 'PENDING' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('PENDING')}
          >
            <span>Chờ kiểm duyệt</span>
            <span className={`${styles.tabCount} ${counts.PENDING > 0 ? styles.countAlert : ''} tabular-nums`}>
              {counts.PENDING}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'STORAGE'}
            className={`${styles.tabBtn} ${activeTab === 'STORAGE' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('STORAGE')}
          >
            <span>Kho đồ trường</span>
            <span className={`${styles.tabCount} tabular-nums`}>{counts.STORAGE}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ALL'}
            className={`${styles.tabBtn} ${activeTab === 'ALL' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('ALL')}
          >
            <span>Tất cả bài đăng</span>
            <span className={`${styles.tabCount} tabular-nums`}>{counts.ALL}</span>
          </button>
        </div>

        <div className={styles.searchBox}>
          <SearchIcon size={16} className={styles.searchIcon} />
          <label htmlFor="admin-posts-search" className="sr-only">
            Tìm bài đăng theo tiêu đề, người đăng hoặc mã biên bản
          </label>
          <input
            id="admin-posts-search"
            type="search"
            className={`form-input ${styles.searchInput}`}
            placeholder="Tìm theo tiêu đề, MSSV, vị trí, mã biên bản..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className={`card ${styles.emptyState}`}>Đang tải danh sách bài đăng...</div>
      ) : visiblePosts.length === 0 ? (
        <div className={`card ${styles.emptyState}`}>
          <CheckCircleIcon size={36} className={styles.emptyIcon} />
          <h2>Không có bài đăng nào trong mục này</h2>
          <p>
            {activeTab === 'PENDING'
              ? 'Tất cả bài đăng chờ duyệt đã được xử lý sạch sẽ.'
              : 'Thử thay đổi từ khóa tìm kiếm hoặc chuyển tab.'}
          </p>
        </div>
      ) : (
        <div
          className="table-wrapper"
          tabIndex={0}
          role="region"
          aria-label="Danh sách bài đăng quản trị"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Bài đăng</th>
                <th scope="col">Loại &amp; Danh mục</th>
                <th scope="col">Vị trí &amp; Thời gian</th>
                <th scope="col">Người đăng / Giao nộp</th>
                <th scope="col">Trạng thái</th>
                <th scope="col">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {visiblePosts.map((post) => {
                const statusMeta = POST_STATUS_META[post.status];
                return (
                  <tr key={post.postId}>
                    <th scope="row" data-label="Bài đăng">
                      <div className={styles.postCell}>
                        {post.imageUrls[0] ? (
                          <img src={post.imageUrls[0]} alt="" className={styles.thumb} />
                        ) : (
                          <div className={styles.thumbPlaceholder} aria-hidden="true">
                            <ImageIcon size={18} />
                          </div>
                        )}
                        <div className={styles.postInfo}>
                          <Link to={`/posts/${post.postId}`} className={styles.postLink}>
                            {post.title}
                          </Link>
                          <div className={styles.postSubRow}>
                            <span className="mono">#{post.postId}</span>
                            {post.isStoragePost && (
                              <span className="badge badge-teal">
                                <BuildingIcon size={11} />
                                {post.handoverCode || 'Lưu kho trường'}
                              </span>
                            )}
                          </div>
                          {post.rejectReason && (
                            <p className={styles.rejectNote}>
                              <AlertTriangleIcon size={12} /> Lý do từ chối: {post.rejectReason}
                            </p>
                          )}
                        </div>
                      </div>
                    </th>

                    <td data-label="Loại & Danh mục">
                      <div className={styles.stackCell}>
                        <span className={`badge ${post.itemType === 'LOST' ? 'badge-lost' : 'badge-found'}`}>
                          {post.itemType === 'LOST' ? 'Báo mất' : 'Nhặt được'}
                        </span>
                        <span className={styles.mutedText}>{post.category.categoryName}</span>
                      </div>
                    </td>

                    <td data-label="Vị trí & Thời gian">
                      <div className={styles.stackCell}>
                        <span className={styles.locText}>{formatLocationLabel(post.location)}</span>
                        <span className={styles.mutedText}>{formatDateVN(post.incidentDate)}</span>
                      </div>
                    </td>

                    <td data-label="Người đăng / Giao nộp">
                      <div className={styles.stackCell}>
                        <strong>{post.author.fullName}</strong>
                        <span className={styles.mutedText}>
                          {post.author.studentId ? `MSSV: ${post.author.studentId}` : ROLE_LABELS[post.author.role]}
                        </span>
                        {post.handoverBy && (
                          <span className={styles.handoverTag}>Giao nộp: {post.handoverBy}</span>
                        )}
                      </div>
                    </td>

                    <td data-label="Trạng thái">
                      <span className={`badge ${statusMeta.badgeClass}`}>{statusMeta.label}</span>
                    </td>

                    <td data-label="Thao tác">
                      <div className={styles.actionsCell}>
                        {post.status === 'PENDING' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              disabled={submittingAction}
                              onClick={() => handleApprove(post)}
                            >
                              <CheckCircleIcon size={14} />
                              <span>Duyệt</span>
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={submittingAction}
                              onClick={() => openRejectModal(post)}
                            >
                              <XCircleIcon size={14} />
                              <span>Từ chối</span>
                            </button>
                          </>
                        )}
                        {post.isStoragePost && (
                          <button
                            type="button"
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => setReceiptPost(post)}
                          >
                            <PrinterIcon size={14} />
                            <span>Biên bản</span>
                          </button>
                        )}
                        <Link to={`/posts/${post.postId}`} className="btn btn-secondary btn-sm">
                          Chi tiết
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal 1: Reject Post (BR-ADM-01) */}
      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Từ chối kiểm duyệt bài đăng"
        subtitle={rejectTarget ? `#${rejectTarget.postId} — ${rejectTarget.title}` : undefined}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              autoFocus
              onClick={() => setRejectTarget(null)}
            >
              Hủy
            </button>
            <button
              type="submit"
              form="reject-post-form"
              className="btn btn-danger"
              disabled={submittingAction}
            >
              Xác nhận Từ chối
            </button>
          </>
        }
      >
        <form id="reject-post-form" onSubmit={handleConfirmReject} className={styles.modalForm} noValidate>
          <p className={styles.modalHint}>
            Theo quy định <strong>BR-ADM-01</strong>, quản trị viên bắt buộc cung cấp lý do rõ ràng
            để gửi thông báo cho sinh viên khắc phục.
          </p>

          <div className={styles.presetWrap}>
            <span className={styles.presetLabel}>Chọn nhanh lý do phổ biến:</span>
            <div className={styles.presetList}>
              {REJECT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={styles.presetChip}
                  onClick={() => {
                    setRejectReason(preset);
                    setRejectError('');
                  }}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="reject-reason" className="form-label">
              Lý do từ chối <span className="form-required">*</span>
            </label>
            <textarea
              id="reject-reason"
              className="form-textarea"
              rows={3}
              value={rejectReason}
              aria-invalid={Boolean(rejectError)}
              onChange={(e) => {
                setRejectReason(e.target.value);
                setRejectError('');
              }}
              placeholder="Nhập lý do cụ thể (VD: Ảnh chụp thẻ sinh viên/CCCD chưa làm mờ mã số)..."
            />
            {rejectError && (
              <span className="form-error" role="alert">
                {rejectError}
              </span>
            )}
          </div>
        </form>
      </Modal>

      {/* Modal 2: Create Storage Intake Post (UC-10) */}
      <Modal
        isOpen={storageOpen}
        onClose={() => setStorageOpen(false)}
        title="Tiếp nhận Lưu kho trường & Lập biên bản"
        subtitle="Tin lưu kho do Bảo vệ / Phòng CTSV lập sẽ tự động hiển thị (APPROVED)"
        maxWidth={640}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setStorageOpen(false)}>
              Đóng
            </button>
            <button
              type="submit"
              form="storage-post-form"
              className="btn btn-primary"
              disabled={submittingAction || stUploading}
            >
              Lưu kho &amp; Xuất biên bản
            </button>
          </>
        }
      >
        <form id="storage-post-form" onSubmit={handleCreateStoragePost} className={styles.modalForm} noValidate>
          {stError && (
            <div className="error-summary" role="alert">
              <div className="error-summary-title">{stError}</div>
            </div>
          )}

          <div className="form-field">
            <label htmlFor="st-title" className="form-label">
              Tên đồ vật tiếp nhận <span className="form-required">*</span>
            </label>
            <input
              id="st-title"
              type="text"
              className="form-input"
              placeholder="VD: Chìa khóa xe Honda AirBlade có móc khóa xanh"
              value={stTitle}
              onChange={(e) => setStTitle(e.target.value)}
              maxLength={150}
            />
          </div>

          <div className={styles.twoCol}>
            <div className="form-field">
              <label htmlFor="st-category" className="form-label">
                Danh mục <span className="form-required">*</span>
              </label>
              <select
                id="st-category"
                className="form-select"
                value={stCategoryId}
                onChange={(e) => setStCategoryId(Number(e.target.value))}
              >
                {categories.map((c) => (
                  <option key={c.categoryId} value={c.categoryId}>
                    {c.categoryName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="st-date" className="form-label">
                Ngày tiếp nhận <span className="form-required">*</span>
              </label>
              <input
                id="st-date"
                type="date"
                className="form-input"
                max={todayDateInput()}
                value={stDate}
                onChange={(e) => setStDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field">
            <span className="form-label">
              Vị trí lưu kho / tiếp nhận <span className="form-required">*</span>
            </span>
            <CascadingLocationPicker
              locations={locations}
              mode="select"
              idPrefix="st-loc"
              required
              value={stLocation}
              onChange={setStLocation}
            />
          </div>

          <div className="form-field">
            <label htmlFor="st-handover" className="form-label">
              Họ tên / MSSV người nhặt giao nộp <span className="form-required">*</span>
            </label>
            <input
              id="st-handover"
              type="text"
              className="form-input"
              placeholder="VD: Nguyễn Văn A - MSSV 2251120145 (hoặc Khách vãng lai)"
              value={stHandoverBy}
              onChange={(e) => setStHandoverBy(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="st-desc" className="form-label">
              Mô tả hiện trạng lưu kho (giấu chi tiết mật để đối chiếu) <span className="form-required">*</span>
            </label>
            <textarea
              id="st-desc"
              className="form-textarea"
              rows={3}
              placeholder="Ghi chú tình trạng tài sản khi tiếp nhận, số ngăn tủ lưu trữ và lưu ý khi sinh viên đến nhận..."
              value={stDescription}
              onChange={(e) => setStDescription(e.target.value)}
            />
          </div>

          <div className="form-field">
            <span className="form-label">Ảnh chụp niêm phong (Tối đa 3 ảnh)</span>
            <label className={styles.uploadBox}>
              <UploadIcon size={18} />
              <span>{stUploading ? 'Đang nén và tải ảnh...' : 'Chọn ảnh JPG / PNG / WEBP'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                disabled={stUploading || stImages.length >= 3}
                onChange={(e) => handleStorageImageSelect(e.target.files)}
              />
            </label>
            {stImages.length > 0 && (
              <div className={styles.previewRow}>
                {stImages.map((src, idx) => (
                  <div key={src} className={styles.previewItem}>
                    <img src={src} alt={`Ảnh lưu kho ${idx + 1}`} />
                    <button
                      type="button"
                      className={styles.removeImgBtn}
                      onClick={() => setStImages((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Xóa ảnh ${idx + 1}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>
      </Modal>

      {/* Modal 3: Printable Handover Receipt (UC-10) */}
      <Modal
        isOpen={Boolean(receiptPost)}
        onClose={() => setReceiptPost(null)}
        title="Biên bản Tiếp nhận Đồ thất lạc Lưu kho"
        subtitle={receiptPost?.handoverCode || (receiptPost ? `Mã tin #${receiptPost.postId}` : undefined)}
        maxWidth={640}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setReceiptPost(null)}>
              Đóng
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.print()}
            >
              <PrinterIcon size={16} />
              <span>In biên bản</span>
            </button>
          </>
        }
      >
        {receiptPost && (
          <div className={styles.receiptSheet}>
            <div className={styles.receiptHeader}>
              <img src={uthLogo} alt="UTH" className={styles.receiptLogo} />
              <div className={styles.receiptOrg}>
                <strong>TRƯỜNG ĐẠI HỌC GIAO THÔNG VẬN TẢI TP.HCM</strong>
                <span>Hệ thống Tìm kiếm Đồ thất lạc Nội bộ (CLFS)</span>
              </div>
            </div>

            <div className={styles.receiptTitleBlock}>
              <h3>BIÊN BẢN GIAO NHẬN ĐỒ THẤT LẠC LƯU KHO</h3>
              <p className="mono">
                Số biên bản: {receiptPost.handoverCode || `BB-UTH-${receiptPost.postId}`} • Ngày lập:{' '}
                {formatDateTimeVN(receiptPost.createdAt)}
              </p>
            </div>

            <dl className={styles.receiptGrid}>
              <div>
                <dt>Vật phẩm tiếp nhận</dt>
                <dd><strong>{receiptPost.title}</strong></dd>
              </div>
              <div>
                <dt>Danh mục</dt>
                <dd>{receiptPost.category.categoryName}</dd>
              </div>
              <div>
                <dt>Địa điểm lưu kho</dt>
                <dd>{formatLocationLabel(receiptPost.location)}</dd>
              </div>
              <div>
                <dt>Người nhặt giao nộp</dt>
                <dd>{receiptPost.handoverBy || 'Chưa ghi nhận'}</dd>
              </div>
              <div>
                <dt>Cán bộ tiếp nhận</dt>
                <dd>
                  {receiptPost.author.fullName} ({ROLE_LABELS[receiptPost.author.role]})
                </dd>
              </div>
              <div>
                <dt>Mô tả hiện trạng</dt>
                <dd>{receiptPost.description}</dd>
              </div>
            </dl>

            <div className={styles.signatureRow}>
              <div className={styles.signatureCol}>
                <strong>Bên giao nộp</strong>
                <span>(Ký và ghi rõ họ tên)</span>
              </div>
              <div className={styles.signatureCol}>
                <strong>Cán bộ tiếp nhận lưu kho</strong>
                <span>(Ký và xác nhận đơn vị)</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
