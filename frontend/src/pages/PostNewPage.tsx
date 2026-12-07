import { useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { CAMPUSES, ROUTES, UPLOAD_CONSTRAINTS, isAdminRole } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import { catalogService, imageService, postService } from '@services/clfsService';
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  CloseIcon,
  ShieldCheckIcon,
  UploadIcon,
} from '@components/ui/Icons/Icons';
import type { ImageUploadResponse, ItemType } from '@/types';
import styles from './PostNewPage.module.css';

interface FormErrors {
  title?: string;
  categoryId?: string;
  locationId?: string;
  incidentDate?: string;
  description?: string;
  images?: string;
}

function getLocalDateTimeMax(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

export default function PostNewPage() {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const categories = catalogService.getCategories();
  const locations = catalogService.getLocations();

  const initialType: ItemType = searchParams.get('type') === 'FOUND' ? 'FOUND' : 'LOST';

  const [itemType, setItemType] = useState<ItemType>(initialType);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [campusFilter, setCampusFilter] = useState<string>('');
  const [locationId, setLocationId] = useState<string>('');
  const [locSearch, setLocSearch] = useState('');
  const [incidentDate, setIncidentDate] = useState(getLocalDateTimeMax());
  const [description, setDescription] = useState('');
  const [handoverBy, setHandoverBy] = useState('');
  const [uploadedImages, setUploadedImages] = useState<ImageUploadResponse[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const groupedLocations = useMemo(() => {
    const q = locSearch.trim().toLowerCase();
    const filtered = locations.filter((l) => {
      if (campusFilter && !l.buildingName.startsWith(campusFilter)) return false;
      if (q && !`${l.buildingName} ${l.floor ?? ''} ${l.roomZone}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    const map = new Map<string, typeof locations>();
    filtered.forEach((loc) => {
      const arr = map.get(loc.buildingName) ?? [];
      arr.push(loc);
      map.set(loc.buildingName, arr);
    });
    return Array.from(map.entries());
  }, [locations, campusFilter, locSearch]);

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  // SRS FR-POST-04: Show prominent yellow privacy warning on FOUND or Giấy tờ (2) / Ví (3)
  const selectedCatNum = Number(categoryId);
  const showSensitiveWarning = itemType === 'FOUND' || selectedCatNum === 2 || selectedCatNum === 3;
  const isStaffAdmin = isAdminRole(user.role);

  const clearFieldError = (field: keyof FormErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileSelection = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const errMsg = imageService.validateFiles(files, uploadedImages.length);
    if (errMsg) {
      setErrors((prev) => ({ ...prev, images: errMsg }));
      showToast(errMsg, 'error');
      return;
    }

    setErrors((prev) => ({ ...prev, images: undefined }));
    setUploading(true);
    try {
      const results = await imageService.uploadImages(files);
      setUploadedImages((prev) => [...prev, ...results]);
      showToast(`Đã tải lên & tự động nén ${results.length} ảnh thành công`, 'success');
    } catch (err) {
      const msg = (err as { message?: string })?.message || 'Lỗi tải ảnh lên hệ thống';
      setErrors((prev) => ({ ...prev, images: msg }));
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (idx: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== idx));
    clearFieldError('images');
  };

  const validateAll = (): FormErrors => {
    const next: FormErrors = {};
    const trimmedTitle = title.trim();
    if (!trimmedTitle) next.title = 'Tiêu đề bài đăng không được để trống';
    else if (trimmedTitle.length > 255) next.title = 'Tiêu đề bài đăng không được vượt quá 255 ký tự';

    if (!categoryId) next.categoryId = 'Danh mục đồ vật không được để trống';
    if (!locationId) next.locationId = 'Địa điểm xảy ra sự việc không được để trống';

    if (!incidentDate) {
      next.incidentDate = 'Thời điểm mất/nhặt đồ không được để trống';
    } else if (new Date(incidentDate).getTime() > Date.now() + 60_000) {
      next.incidentDate = 'Thời điểm xảy ra sự việc không được lớn hơn thời điểm hiện tại';
    }

    if (!description.trim()) next.description = 'Mô tả chi tiết không được để trống';
    if (uploadedImages.length > UPLOAD_CONSTRAINTS.MAX_FILES) {
      next.images = 'Mỗi bài đăng chỉ được phép đính kèm tối đa 3 ảnh';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateAll();
    setErrors(validation);

    if (Object.keys(validation).length > 0) {
      window.setTimeout(() => errorSummaryRef.current?.focus(), 0);
      return;
    }

    setSubmitting(true);
    try {
      const created = await postService.createPost(
        {
          title: title.trim(),
          itemType,
          categoryId: Number(categoryId),
          locationId: Number(locationId),
          incidentDate: incidentDate.length === 16 ? `${incidentDate}:00` : incidentDate,
          description: description.trim(),
          imageUrls: uploadedImages.map((i) => i.imageUrl),
          handoverBy: isStaffAdmin && itemType === 'FOUND' ? handoverBy.trim() : undefined,
        },
        user,
      );

      const statusMsg =
        created.status === 'APPROVED'
          ? 'Bài đăng đã được tự động duyệt và hiển thị công khai ngay lập tức.'
          : 'Bài đăng đã lưu ở trạng thái Chờ kiểm duyệt (PENDING).';
      showToast(statusMsg, 'success', 'Đăng tin thành công');
      navigate(`/posts/${created.postId}`);
    } catch (err) {
      showToast((err as { message?: string })?.message || 'Không thể tạo bài đăng', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const errorEntries = Object.entries(errors).filter(([, v]) => Boolean(v)) as Array<[keyof FormErrors, string]>;
  const fieldIdMap: Record<keyof FormErrors, string> = {
    title: 'post-title',
    categoryId: 'post-category',
    locationId: 'post-location',
    incidentDate: 'post-incident-date',
    description: 'post-description',
    images: 'post-images',
  };

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.breadcrumb}>
        <Link to={ROUTES.POSTS} className="btn btn-ghost btn-sm">
          <ArrowLeftIcon size={16} /> Quay lại danh sách
        </Link>
      </div>

      <div className={styles.header}>
        <h1 className={styles.title}>Đăng tin Mất đồ / Nhặt được</h1>
        <p className={styles.subtitle}>
          Hoàn thành biểu mẫu nhanh dưới 2 phút. Thông tin người đăng: <strong>{user.fullName}</strong>{' '}
          {user.studentId && <span className="mono">({user.studentId})</span>} — số điện thoại của bạn luôn được ẩn công khai.
        </p>
      </div>

      {/* Role Auto-Approval Notice (BR-POST-01) */}
      <div className={isStaffAdmin ? styles.roleNoticeAdmin : styles.roleNoticeStudent}>
        <ShieldCheckIcon size={18} />
        <span>
          {isStaffAdmin
            ? 'Tài khoản thuộc Ban Quản trị / Bảo vệ / CTSV: bài đăng mới sẽ được tự động duyệt (APPROVED) và hiển thị công khai ngay.'
            : 'Bài đăng của Sinh viên / Giảng viên mặc định vào trạng thái Chờ duyệt (PENDING) trước khi hiển thị công khai.'}
        </span>
      </div>

      {/* Focusable Error Summary (ui-ux-pro-max & WCAG) */}
      {errorEntries.length > 0 && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          aria-labelledby="post-form-error-title"
          className="error-summary"
        >
          <h2 id="post-form-error-title" className="error-summary-title">
            Vui lòng kiểm tra lại {errorEntries.length} thông tin chưa hợp lệ:
          </h2>
          <ul className="error-summary-list">
            {errorEntries.map(([field, message]) => (
              <li key={field}>
                <a href={`#${fieldIdMap[field]}`}>{message}</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form className={styles.formCard} onSubmit={handleSubmit} noValidate>
        {/* (1) Segmented ItemType Selector */}
        <fieldset className={styles.fieldset}>
          <legend className="form-label">
            1. Loại bài đăng <span className="form-required">*</span>
          </legend>
          <div className={styles.typeGrid}>
            <button
              type="button"
              aria-pressed={itemType === 'LOST'}
              className={`${styles.typeOption} ${itemType === 'LOST' ? styles.typeLostActive : ''}`}
              onClick={() => setItemType('LOST')}
            >
              <span className={styles.typeDotLost} aria-hidden="true" />
              <div>
                <div className={styles.typeLabel}>Tôi làm mất đồ (LOST)</div>
                <div className={styles.typeHint}>Đăng tin tìm lại tài sản thất lạc</div>
              </div>
            </button>

            <button
              type="button"
              aria-pressed={itemType === 'FOUND'}
              className={`${styles.typeOption} ${itemType === 'FOUND' ? styles.typeFoundActive : ''}`}
              onClick={() => setItemType('FOUND')}
            >
              <span className={styles.typeDotFound} aria-hidden="true" />
              <div>
                <div className={styles.typeLabel}>Tôi nhặt được đồ (FOUND)</div>
                <div className={styles.typeHint}>Thông báo tìm chủ nhân nhận lại đồ</div>
              </div>
            </button>
          </div>
        </fieldset>

        {/* (3) Mandatory Sensitive Document Warning Banner (SRS FR-POST-04) */}
        {showSensitiveWarning && (
          <div className={styles.warningBanner} role="note">
            <AlertTriangleIcon size={22} className={styles.warningIcon} />
            <div>
              <strong className={styles.warningTitle}>
                Cảnh báo bảo mật thông tin cá nhân (FR-POST-04)
              </strong>
              <p className={styles.warningText}>
                Không chụp rõ số CCCD, Mã số sinh viên (MSSV), số thẻ ngân hàng / mã CVV khi tải ảnh giấy tờ hoặc ví.
                Với bài <strong>Nhặt được (FOUND)</strong>, hãy giữ kín 1–2 đặc điểm nhận dạng riêng để đối chiếu khi người mất gửi yêu cầu Claim.
              </p>
            </div>
          </div>
        )}

        {/* (2) Core Metadata */}
        <div className="form-field">
          <label htmlFor="post-title" className="form-label">
            Tiêu đề bài đăng <span className="form-required">*</span>
          </label>
          <input
            id="post-title"
            name="title"
            type="text"
            maxLength={255}
            required
            className="form-input"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'post-title-err' : 'post-title-hint'}
            placeholder={
              itemType === 'LOST'
                ? 'Ví dụ: Làm rơi ví da nâu gần Nhà ăn Võ Oanh'
                : 'Ví dụ: Nhặt được tai nghe AirPods Pro tại Phòng B101'
            }
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              clearFieldError('title');
            }}
          />
          <span id="post-title-hint" className="form-hint">
            Tối đa 255 ký tự ({title.length}/255). Tiêu đề rõ ràng giúp tìm kiếm Full-text chính xác hơn.
          </span>
          {errors.title && <span id="post-title-err" className="form-error">{errors.title}</span>}
        </div>

        <div className={styles.twoCol}>
          <div className="form-field">
            <label htmlFor="post-category" className="form-label">
              Danh mục đồ vật <span className="form-required">*</span>
            </label>
            <select
              id="post-category"
              name="categoryId"
              required
              className="form-select"
              aria-invalid={Boolean(errors.categoryId)}
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                clearFieldError('categoryId');
              }}
            >
              <option value="">-- Chọn danh mục ({categories.length} nhóm chuẩn) --</option>
              {categories.map((cat) => (
                <option key={cat.categoryId} value={cat.categoryId}>
                  {cat.categoryName}
                </option>
              ))}
            </select>
            {errors.categoryId && <span className="form-error">{errors.categoryId}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="post-incident-date" className="form-label">
              Thời điểm mất / nhặt đồ <span className="form-required">*</span>
            </label>
            <input
              id="post-incident-date"
              name="incidentDate"
              type="datetime-local"
              max={getLocalDateTimeMax()}
              required
              className="form-input"
              aria-invalid={Boolean(errors.incidentDate)}
              value={incidentDate}
              onChange={(e) => {
                setIncidentDate(e.target.value);
                clearFieldError('incidentDate');
              }}
            />
            {errors.incidentDate && <span className="form-error">{errors.incidentDate}</span>}
          </div>
        </div>

        {/* Searchable UTH Campus Locations */}
        <div className="form-field">
          <label htmlFor="post-location" className="form-label">
            Địa điểm trong trường UTH ({locations.length} vị trí chuẩn) <span className="form-required">*</span>
          </label>
          <div className={styles.twoCol}>
            <select
              id="post-campus-filter"
              className="form-select"
              aria-label="Lọc theo cơ sở UTH"
              value={campusFilter}
              onChange={(e) => {
                setCampusFilter(e.target.value);
                setLocationId('');
              }}
            >
              <option value="">Tất cả cơ sở ({CAMPUSES.length})</option>
              {CAMPUSES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name} ({c.address})
                </option>
              ))}
            </select>

            <input
              type="search"
              className="form-input"
              placeholder="Gõ nhanh để lọc phòng/tòa (vd: B101, F, Thư viện, Tô Ký)..."
              value={locSearch}
              onChange={(e) => setLocSearch(e.target.value)}
              aria-label="Lọc nhanh danh sách địa điểm UTH"
            />
          </div>
          <select
            id="post-location"
            name="locationId"
            required
            className="form-select"
            aria-invalid={Boolean(errors.locationId)}
            value={locationId}
            onChange={(e) => {
              setLocationId(e.target.value);
              clearFieldError('locationId');
            }}
          >
            <option value="">-- Chọn Tòa nhà / Tầng / Phòng học --</option>
            {groupedLocations.map(([building, items]) => (
              <optgroup key={building} label={building}>
                {items.map((loc) => (
                  <option key={loc.locationId} value={loc.locationId}>
                    {loc.floor ? `${loc.floor} — ${loc.roomZone}` : loc.roomZone}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {errors.locationId && <span className="form-error">{errors.locationId}</span>}
        </div>

        {isStaffAdmin && itemType === 'FOUND' && (
          <div className="form-field">
            <label htmlFor="post-handover-by" className="form-label">
              Người bàn giao đồ trực tiếp vào Kho trường (tùy chọn — FR-ADM-02)
            </label>
            <input
              id="post-handover-by"
              type="text"
              className="form-input"
              placeholder="Ví dụ: Nguyễn Văn B (MSSV: 2251120188)"
              value={handoverBy}
              onChange={(e) => setHandoverBy(e.target.value)}
            />
          </div>
        )}

        {/* (4) Multi-file Image Dropzone (0..3 images, <= 5MB, auto compress) */}
        <div className="form-field">
          <label htmlFor="post-images" className="form-label">
            Hình ảnh đính kèm ({uploadedImages.length}/{UPLOAD_CONSTRAINTS.MAX_FILES} ảnh)
          </label>

          <div className={styles.dropzone}>
            <input
              id="post-images"
              type="file"
              accept={UPLOAD_CONSTRAINTS.ACCEPTED_EXTENSIONS}
              multiple
              disabled={uploading || uploadedImages.length >= UPLOAD_CONSTRAINTS.MAX_FILES}
              className={styles.fileInput}
              onChange={(e) => {
                void handleFileSelection(e.target.files);
                e.target.value = '';
              }}
            />
            <UploadIcon size={28} className={styles.dropIcon} />
            <div className={styles.dropText}>
              {uploading
                ? 'Đang kiểm tra định dạng & nén ảnh (≤ 1280px, JPEG 0.75)...'
                : uploadedImages.length >= UPLOAD_CONSTRAINTS.MAX_FILES
                  ? 'Đã đạt giới hạn tối đa 3 ảnh / bài đăng'
                  : 'Chọn hoặc kéo thả tối đa 3 ảnh (JPG, JPEG, PNG, WEBP • ≤ 5MB/ảnh)'}
            </div>
            <span className="form-hint">Ảnh được tự động thu phóng &amp; nén trên server trước khi lưu.</span>
          </div>
          {errors.images && <span className="form-error">{errors.images}</span>}

          {uploadedImages.length > 0 && (
            <div className={styles.previewGrid}>
              {uploadedImages.map((img, idx) => (
                <div key={`${img.originalFileName}-${idx}`} className={styles.previewCard}>
                  <img src={img.imageUrl} alt={img.originalFileName} className={styles.previewImg} />
                  <div className={styles.previewMeta}>
                    <span className={styles.previewName}>{img.originalFileName}</span>
                    <span className="badge badge-teal mono">{img.compressionRatio}</span>
                  </div>
                  <button
                    type="button"
                    className={styles.removeImgBtn}
                    onClick={() => removeImage(idx)}
                    aria-label={`Xóa ảnh ${img.originalFileName}`}
                  >
                    <CloseIcon size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* (5) Detailed Description */}
        <div className="form-field">
          <label htmlFor="post-description" className="form-label">
            Mô tả chi tiết <span className="form-required">*</span>
          </label>
          <textarea
            id="post-description"
            name="description"
            required
            rows={5}
            className="form-textarea"
            aria-invalid={Boolean(errors.description)}
            placeholder={
              itemType === 'LOST'
                ? 'Mô tả màu sắc, nhãn hiệu, đặc điểm nhận dạng, thời gian & hoàn cảnh làm mất...'
                : 'Mô tả sơ bộ món đồ nhặt được và nơi đang giữ. Giữ lại vài chi tiết đặc biệt để xác minh chủ nhân...'
            }
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              clearFieldError('description');
            }}
          />
          {errors.description && <span className="form-error">{errors.description}</span>}
        </div>

        <div className={styles.submitRow}>
          <Link to={ROUTES.POSTS} className="btn btn-secondary btn-lg">
            Hủy bỏ
          </Link>
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting || uploading}>
            <CheckCircleIcon size={18} />
            {submitting ? 'Đang gửi bài đăng...' : 'Gửi bài đăng'}
          </button>
        </div>
      </form>
    </div>
  );
}
