import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ROUTES, UPLOAD_CONSTRAINTS, formatDateTimeVN, formatLocationLabel } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import { claimService, imageService, postService } from '@services/clfsService';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  CloseIcon,
  MapPinIcon,
  ShieldCheckIcon,
  UploadIcon,
} from '@components/ui/Icons/Icons';
import type { Post } from '@/types';
import styles from './ClaimPage.module.css';

export default function ClaimPage() {
  const { postId } = useParams<{ postId: string }>();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [proofDescription, setProofDescription] = useState('');
  const [proofAttachmentUrl, setProofAttachmentUrl] = useState('');
  const [proofFileName, setProofFileName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await postService.getPostById(Number(postId));
        if (active) setPost(data);
      } catch (err) {
        if (active) setErrorMsg((err as { message?: string })?.message || 'Không tìm thấy bài đăng');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [postId]);

  if (!isAuthenticated || !user) return <Navigate to={ROUTES.LOGIN} replace />;
  if (loading) return <LoadingSpinner fullScreen />;

  if (!post) {
    return (
      <div className={`container ${styles.page}`}>
        <div className="error-summary" role="alert">{errorMsg || 'Bài đăng không tồn tại'}</div>
        <Link to={ROUTES.POSTS} className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
          Về danh sách
        </Link>
      </div>
    );
  }

  const handleUploadProof = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    const single = [files[0]];
    const err = imageService.validateFiles(single, 0);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setUploading(true);
    setErrorMsg('');
    try {
      const [uploaded] = await imageService.uploadImages(single);
      setProofAttachmentUrl(uploaded.imageUrl);
      setProofFileName(uploaded.originalFileName);
      showToast('Đã tải ảnh minh chứng thành công', 'success');
    } catch (e) {
      setErrorMsg((e as { message?: string })?.message || 'Lỗi tải ảnh minh chứng');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const trimmed = proofDescription.trim();
    if (trimmed.length < 15) {
      setErrorMsg('Vui lòng nhập mô tả đặc điểm chứng minh quyền sở hữu (tối thiểu 15 ký tự)');
      return;
    }

    setSubmitting(true);
    try {
      await claimService.createClaim(
        {
          postId: post.postId,
          proofDescription: trimmed,
          proofAttachmentUrl: proofAttachmentUrl || undefined,
        },
        user,
      );
      showToast(
        'Yêu cầu xác minh (SUBMITTED) đã được gửi kèm thông báo Email tới người nhặt đồ.',
        'success',
        'Đã gửi yêu cầu nhận lại đồ',
      );
      navigate(ROUTES.MY_CLAIMS);
    } catch (err) {
      setErrorMsg((err as { message?: string })?.message || 'Không thể gửi yêu cầu nhận đồ');
    } finally {
      setSubmitting(false);
    }
  };

  const blockedReason =
    post.itemType !== 'FOUND' || post.status !== 'APPROVED'
      ? 'Chỉ các bài đăng loại Nhặt được (FOUND) đang ở trạng thái Đã duyệt (APPROVED) mới được gửi yêu cầu Claim.'
      : post.author.userId === user.userId
        ? 'Bạn không thể gửi yêu cầu nhận đồ trên bài đăng do chính mình tạo.'
        : null;

  return (
    <div className={`container ${styles.page}`}>
      <Link to={`/posts/${post.postId}`} className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
        <ArrowLeftIcon size={16} /> Quay lại chi tiết bài đăng
      </Link>

      <div className={styles.header}>
        <h1 className={styles.title}>Gửi yêu cầu xác minh nhận lại đồ</h1>
        <p className={styles.subtitle}>
          Cung cấp đặc điểm nhận dạng riêng biệt để người nhặt đồ đối chiếu. Số điện thoại của hai bên chỉ được mở khóa khi yêu cầu được chấp nhận (ACCEPTED).
        </p>
      </div>

      {/* (1) Read-only Target FOUND Post Summary */}
      <div className={styles.summaryCard}>
        <div className={styles.summaryTop}>
          <span className="badge badge-found">Nhặt được (FOUND)</span>
          <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            POST #{post.postId}
          </span>
        </div>
        <h2 className={styles.summaryTitle}>{post.title}</h2>
        <div className={styles.summaryMeta}>
          <span><MapPinIcon size={14} /> {formatLocationLabel(post.location)}</span>
          <span>Người nhặt: <strong>{post.author.fullName}</strong></span>
          <span>Thời điểm nhặt: {formatDateTimeVN(post.incidentDate)}</span>
        </div>
      </div>

      {blockedReason ? (
        <div className="error-summary" role="alert">
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <AlertTriangleIcon size={18} />
            <strong>{blockedReason}</strong>
          </div>
        </div>
      ) : (
        <form className={styles.formCard} onSubmit={handleSubmit} noValidate>
          {errorMsg && (
            <div className="error-summary" role="alert">
              <div className="error-summary-title">{errorMsg}</div>
            </div>
          )}

          {/* (2) ProofDescription (15..2000 chars) */}
          <div className="form-field">
            <label htmlFor="claim-proof" className="form-label">
              Mô tả bằng chứng sở hữu (ProofDescription) <span className="form-required">*</span>
            </label>
            <textarea
              id="claim-proof"
              required
              minLength={15}
              maxLength={2000}
              rows={5}
              className="form-textarea"
              placeholder="Ví dụ: Vết xước đặc biệt, hình nền màn hình khóa, vật dụng cụ thể bên trong ví/balo, 4 số cuối MSSV hoặc số serial thiết bị..."
              value={proofDescription}
              onChange={(e) => {
                setProofDescription(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
            />
            <span className="form-hint tabular-nums">
              Tối thiểu 15 ký tự, tối đa 2000 ký tự ({proofDescription.trim().length}/2000).
            </span>
          </div>

          {/* (3) Single Optional Proof Image (<= 5MB) */}
          <div className="form-field">
            <label htmlFor="claim-attachment" className="form-label">
              Ảnh minh chứng / Hóa đơn mua hàng (Tùy chọn • Tối đa 1 ảnh ≤ 5MB)
            </label>

            {proofAttachmentUrl ? (
              <div className={styles.attachmentPreview}>
                <img src={proofAttachmentUrl} alt={proofFileName || 'Ảnh minh chứng'} className={styles.attachImg} />
                <div className={styles.attachInfo}>
                  <strong>{proofFileName || 'Ảnh minh chứng đã tải lên'}</strong>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setProofAttachmentUrl('');
                      setProofFileName('');
                    }}
                  >
                    <CloseIcon size={14} /> Xóa ảnh
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.uploadBox}>
                <input
                  id="claim-attachment"
                  type="file"
                  accept={UPLOAD_CONSTRAINTS.ACCEPTED_EXTENSIONS}
                  disabled={uploading}
                  className={styles.fileInput}
                  onChange={(e) => {
                    void handleUploadProof(e.target.files);
                    e.target.value = '';
                  }}
                />
                <UploadIcon size={24} className={styles.uploadIcon} />
                <span>{uploading ? 'Đang tải & nén ảnh minh chứng...' : 'Nhấn để chọn ảnh hóa đơn / ảnh chụp cũ (JPG, PNG, WEBP)'}</span>
              </div>
            )}
          </div>

          <div className={styles.actions}>
            <Link to={`/posts/${post.postId}`} className="btn btn-secondary btn-lg">
              Hủy
            </Link>
            <button type="submit" className="btn btn-success btn-lg" disabled={submitting || uploading}>
              <ShieldCheckIcon size={18} />
              {submitting ? 'Đang gửi yêu cầu...' : 'Gửi yêu cầu xác minh'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
