import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { claimService } from '@services/claimService';
import { ROUTES } from '@constants/index';
import type { Claim } from '@types';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';
import styles from './MyClaimsPage.module.css';

export default function MyClaimsPage() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    claimService.getMyClaims()
      .then(setClaims)
      .catch(err => {
        const error = err as { message?: string };
        setErrorMsg(error.message || 'Không thể tải danh sách yêu cầu của bạn.');
      })
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleString('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const renderStatus = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return <span className={styles.statusAccepted}>✓ Đã chấp thuận</span>;
      case 'REJECTED':
        return <span className={styles.statusRejected}>✕ Bị từ chối</span>;
      default:
        return <span className={styles.statusPending}>⏳ Đang chờ xác minh</span>;
    }
  };

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <h1 className={styles.title}>Yêu cầu nhận đồ của tôi</h1>
        <p className={styles.subtitle}>
          Theo dõi tiến độ xử lý và kết quả xác minh quyền sở hữu tài sản thất lạc
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-16)' }}>
          <LoadingSpinner />
        </div>
      ) : errorMsg ? (
        <div style={{ color: 'var(--color-danger)', textAlign: 'center', padding: 'var(--space-8)' }}>
          ⚠️ {errorMsg}
        </div>
      ) : claims.length === 0 ? (
        <div className={styles.emptyCard}>
          <div style={{ fontSize: '48px', marginBottom: 'var(--space-3)' }}>📬</div>
          <h2 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-2)' }}>
            Chưa có yêu cầu nào
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-6)' }}>
            Bạn chưa gửi yêu cầu xác minh nhận lại đồ vật nào trên hệ thống.
          </p>
          <Link to={ROUTES.POSTS} className="btn btn-primary">
            🔍 Tìm đồ thất lạc
          </Link>
        </div>
      ) : (
        <div className={styles.claimsList}>
          {claims.map(claim => {
            const postId = (claim as any).postId || (claim.post as any)?.postId || (claim.post as any)?.id;
            const postTitle = (claim as any).postTitle || (claim.post as any)?.title || `Bài đăng #${postId}`;

            return (
              <div key={claim.claimId || (claim as any).id} className={styles.claimCard}>
                <div className={styles.cardHeader}>
                  <div>
                    <Link to={`/posts/${postId}`} className={styles.postTitle}>
                      {postTitle}
                    </Link>
                    <div className={styles.claimMeta}>
                      Gửi lúc: {formatDate(claim.createdAt)}
                    </div>
                  </div>
                  <div>
                    {renderStatus(claim.status)}
                  </div>
                </div>

                <div className={styles.claimDesc}>
                  <strong>Bằng chứng của bạn:</strong> {claim.description}
                </div>

                {claim.proofImages && claim.proofImages.length > 0 && (
                  <div className={styles.imagesRow}>
                    {claim.proofImages.map((img, idx) => (
                      <img key={idx} src={img} alt={`Proof ${idx + 1}`} className={styles.claimImg} />
                    ))}
                  </div>
                )}

                {claim.moderatorNote && (
                  <div className={styles.moderatorBox}>
                    <strong>Ghi chú từ người giữ / quản trị viên:</strong> {claim.moderatorNote}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
