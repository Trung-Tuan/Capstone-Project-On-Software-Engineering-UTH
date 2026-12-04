import { useState, useEffect, useRef, type FormEvent } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { postService } from '@services/postService';
import { claimService } from '@services/claimService';
import { ROUTES, UPLOAD_CONSTRAINTS } from '@constants/index';
import type { Post } from '@types';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';
import styles from './ClaimPage.module.css';

interface ImagePreview {
  file: File;
  url: string;
}

export default function ClaimPage() {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [images, setImages] = useState<ImagePreview[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!postId) return;
    postService.getPostById(postId)
      .then(setPost)
      .catch(() => setErrorMsg('Không tìm thấy bài đăng để gửi yêu cầu.'))
      .finally(() => setLoading(false));
  }, [postId]);

  useEffect(() => {
    return () => {
      images.forEach(img => URL.revokeObjectURL(img.url));
    };
  }, [images]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    const valid = files.filter(f => {
      return (
        UPLOAD_CONSTRAINTS.ACCEPTED_TYPES.includes(f.type as any) &&
        f.size <= UPLOAD_CONSTRAINTS.MAX_FILE_SIZE
      );
    });

    const remaining = UPLOAD_CONSTRAINTS.MAX_FILES - images.length;
    const toAdd = valid.slice(0, remaining).map(file => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setImages(prev => [...prev, ...toAdd]);
  };

  const removeImage = (index: number) => {
    setImages(prev => {
      URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!postId || !description.trim()) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      let uploadedUrls: string[] = [];
      if (images.length > 0) {
        const res = await postService.uploadImages(images.map(img => img.file));
        uploadedUrls = res.map(item => item.imageUrl);
      }

      await claimService.createClaim(Number(postId), {
        description: description.trim(),
        contactPhone: contactPhone.trim() || undefined,
        proofImages: uploadedUrls,
      });

      setSuccess(true);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      setErrorMsg(error.response?.data?.message || error.message || 'Gửi yêu cầu nhận lại đồ thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-16)' }}>
        <LoadingSpinner />
      </div>
    );
  }

  if (success) {
    return (
      <div className={`container ${styles.page}`}>
        <div className={styles.successOverlay}>
          <div style={{ fontSize: '48px', marginBottom: 'var(--space-4)' }}>🎉</div>
          <h2 style={{ fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--space-3)' }}>
            Gửi yêu cầu Claim thành công!
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-6)' }}>
            Yêu cầu xác minh của bạn đã được chuyển đến người đăng bài hoặc ban quản trị. Bạn có thể theo dõi trạng thái tại mục "Yêu cầu của tôi".
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center' }}>
            <Link to={ROUTES.MY_CLAIMS} className={styles.submitBtn}>
              📬 Xem danh sách yêu cầu
            </Link>
            <Link to={ROUTES.POSTS} className={styles.backBtn} style={{ display: 'flex', alignItems: 'center' }}>
              📋 Về danh sách bài đăng
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.topHeader}>
        <button type="button" className={styles.backBtn} onClick={() => navigate(-1)}>
          ← Quay lại
        </button>
        <h1 className={styles.headerTitle}>Xác minh nhận lại đồ (Claim)</h1>
      </div>

      {post && (
        <div className={styles.postSummaryCard}>
          <div className={styles.postThumb}>
            {post.imageUrls && post.imageUrls.length > 0 ? (
              <img src={post.imageUrls[0]} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
            ) : (
              <span>{post.type === 'LOST' ? '🔍' : '🎁'}</span>
            )}
          </div>
          <div className={styles.postSummaryInfo}>
            <div className={styles.postSummaryTitle}>{post.title}</div>
            <div className={styles.postSummaryMeta}>
              <span>{post.type === 'LOST' ? '🚨 Tin mất đồ' : '🎁 Tin nhặt được'}</span>
              <span>•</span>
              <span>{typeof post.location === 'object' && post.location !== null ? (post.location as any).buildingName : post.location}</span>
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className={styles.errorBanner} style={{ marginBottom: 'var(--space-4)' }}>
          ⚠️ {errorMsg}
        </div>
      )}

      <form className={styles.formCard} onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="claim-desc">
            Bằng chứng / Mô tả chi tiết xác minh quyền sở hữu *
          </label>
          <span className={styles.labelHelper}>
            Vui lòng mô tả đặc điểm đặc biệt nhận dạng (ví dụ: vết xước, hình nền, phụ kiện đi kèm, đặc điểm bên trong, hóa đơn, v.v.). Tuyệt đối không để lộ mã PIN hay mật khẩu!
          </span>
          <textarea
            id="claim-desc"
            className={styles.textarea}
            rows={5}
            required
            placeholder="Mô tả cụ thể để người giữ đồ hoặc quản trị viên có thể đối chiếu chính xác..."
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="claim-phone">
            Số điện thoại liên hệ xác minh (Tùy chọn)
          </label>
          <input
            id="claim-phone"
            type="tel"
            className={styles.input}
            placeholder="0912345678"
            value={contactPhone}
            onChange={e => setContactPhone(e.target.value)}
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>
            Hình ảnh minh chứng (Tối đa 3 ảnh, ≤ 5MB/ảnh)
          </label>
          <span className={styles.labelHelper}>
            Ảnh hóa đơn mua hàng, ảnh cũ chụp cùng món đồ, hoặc ảnh chụp góc khác để chứng minh.
          </span>
          <div
            className={styles.uploadArea}
            onClick={() => fileInputRef.current?.click()}
          >
            <span>📷 Nhấn để chọn ảnh minh chứng</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={handleImageChange}
            />
          </div>

          {images.length > 0 && (
            <div className={styles.previewGrid}>
              {images.map((img, idx) => (
                <div key={idx} className={styles.previewItem}>
                  <img src={img.url} alt={`Minh chứng ${idx + 1}`} className={styles.previewImg} />
                  <button
                    type="button"
                    className={styles.removeImgBtn}
                    onClick={() => removeImage(idx)}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          className={styles.submitBtn}
          disabled={submitting || !description.trim()}
        >
          {submitting ? 'Đang gửi yêu cầu…' : '🚀 Gửi yêu cầu xác minh'}
        </button>
      </form>
    </div>
  );
}
