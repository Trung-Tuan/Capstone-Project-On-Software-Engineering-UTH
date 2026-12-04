import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDateTimeVN } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import { adminService, claimService } from '@services/clfsService';
import type { ClaimRequest } from '@/types';
import Modal from '@components/ui/Modal/Modal';
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  ImageIcon,
  InboxIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
  UnlockIcon,
  UserIcon,
  XCircleIcon,
} from '@components/ui/Icons/Icons';
import styles from './AdminClaimsPage.module.css';

type ClaimFilter = 'PENDING' | 'RESOLVED' | 'ALL';

export default function AdminClaimsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [claims, setClaims] = useState<ClaimRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<ClaimFilter>('PENDING');

  const [confirmState, setConfirmState] = useState<{
    claim: ClaimRequest;
    action: 'ACCEPTED' | 'REJECTED';
  } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  const loadClaims = async () => {
    setLoading(true);
    try {
      const list = await adminService.getDisputedClaims();
      setClaims(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClaims();
  }, []);

  const counts = useMemo(
    () => ({
      PENDING: claims.filter((c) => c.status === 'SUBMITTED').length,
      RESOLVED: claims.filter((c) => c.status !== 'SUBMITTED').length,
      ALL: claims.length,
    }),
    [claims],
  );

  const visibleClaims = useMemo(() => {
    if (filter === 'PENDING') return claims.filter((c) => c.status === 'SUBMITTED');
    if (filter === 'RESOLVED') return claims.filter((c) => c.status !== 'SUBMITTED');
    return claims;
  }, [claims, filter]);

  const handleConfirmProcess = async () => {
    if (!confirmState || !user) return;
    setProcessing(true);
    try {
      await claimService.processClaim(confirmState.claim.claimId, confirmState.action, user);
      if (confirmState.action === 'ACCEPTED') {
        showToast(
          `Đã chấp nhận Claim #${confirmState.claim.claimId}, mở khóa SĐT và chuyển tin sang CLAIMED`,
          'success',
        );
      } else {
        showToast(`Đã từ chối Claim #${confirmState.claim.claimId}`, 'warning');
      }
      setConfirmState(null);
      await loadClaims();
    } catch (err) {
      showToast((err as { message?: string })?.message || 'Không thể xử lý yêu cầu', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>
            <InboxIcon size={15} />
            Giải quyết tranh chấp &amp; Xác minh Kho trường (UC-11)
          </span>
          <h1 className={styles.title}>Yêu cầu Claim cần hỗ trợ xác minh</h1>
          <p className={styles.subtitle}>
            Gồm các yêu cầu nhận đồ được người nhặt chuyển giao xử lý tranh chấp (FR-CLM-04) và yêu cầu
            đối với đồ vật lưu tại Kho Phòng Bảo vệ / Phòng CTSV.
          </p>
        </div>
      </header>

      <div className={styles.tabs} role="tablist" aria-label="Lọc trạng thái Claim">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'PENDING'}
          className={`${styles.tabBtn} ${filter === 'PENDING' ? styles.tabActive : ''}`}
          onClick={() => setFilter('PENDING')}
        >
          <span>Đang chờ giải quyết</span>
          <span className={`${styles.tabCount} ${counts.PENDING > 0 ? styles.countAlert : ''} tabular-nums`}>
            {counts.PENDING}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={filter === 'RESOLVED'}
          className={`${styles.tabBtn} ${filter === 'RESOLVED' ? styles.tabActive : ''}`}
          onClick={() => setFilter('RESOLVED')}
        >
          <span>Đã xử lý</span>
          <span className={`${styles.tabCount} tabular-nums`}>{counts.RESOLVED}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={filter === 'ALL'}
          className={`${styles.tabBtn} ${filter === 'ALL' ? styles.tabActive : ''}`}
          onClick={() => setFilter('ALL')}
        >
          <span>Tất cả</span>
          <span className={`${styles.tabCount} tabular-nums`}>{counts.ALL}</span>
        </button>
      </div>

      {loading ? (
        <div className={`card ${styles.emptyState}`}>Đang tải danh sách yêu cầu tranh chấp...</div>
      ) : visibleClaims.length === 0 ? (
        <div className={`card ${styles.emptyState}`}>
          <ShieldCheckIcon size={38} className={styles.emptyIcon} />
          <h2>Không có yêu cầu tranh chấp nào trong mục này</h2>
          <p>Các hồ sơ tranh chấp hoặc xác minh kho đồ trường sẽ xuất hiện ngay tại đây.</p>
        </div>
      ) : (
        <div className={styles.claimList}>
          {visibleClaims.map((claim) => {
            const statusClass =
              claim.status === 'ACCEPTED'
                ? 'badge-found'
                : claim.status === 'REJECTED'
                  ? 'badge-rejected'
                  : 'badge-pending';
            const statusLabel =
              claim.status === 'ACCEPTED'
                ? 'Đã chấp nhận'
                : claim.status === 'REJECTED'
                  ? 'Đã từ chối'
                  : 'Đang chờ xác minh';

            return (
              <article key={claim.claimId} className={`card ${styles.claimCard}`}>
                <div className={styles.cardTop}>
                  <div className={styles.cardBadges}>
                    <span className="mono">Claim #{claim.claimId}</span>
                    <span className={`badge ${statusClass}`}>{statusLabel}</span>
                    {claim.escalatedToAdmin && (
                      <span className="badge badge-lost">
                        <AlertTriangleIcon size={12} />
                        Tranh chấp chuyển giao
                      </span>
                    )}
                  </div>
                  <span className={styles.timestamp}>Gửi lúc: {formatDateTimeVN(claim.createdAt)}</span>
                </div>

                {/* Linked Post Strip */}
                <div className={styles.postStrip}>
                  {claim.postImageUrl ? (
                    <img src={claim.postImageUrl} alt="" className={styles.postThumb} />
                  ) : (
                    <div className={styles.postThumbEmpty} aria-hidden="true">
                      <ImageIcon size={18} />
                    </div>
                  )}
                  <div className={styles.postStripBody}>
                    <Link to={`/posts/${claim.postId}`} className={styles.postTitle}>
                      {claim.postTitle}
                    </Link>
                    <div className={styles.postMeta}>
                      <span>
                        <MapPinIcon size={13} /> {claim.postLocationLabel}
                      </span>
                      <span>
                        <UserIcon size={13} /> Người giữ đồ: <strong>{claim.postAuthorName}</strong> ({claim.postAuthorEmail})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Escalate Note */}
                {claim.escalateNote && (
                  <div className={styles.escalateBox} role="note">
                    <AlertTriangleIcon size={16} className={styles.escalateIcon} />
                    <div>
                      <strong>Lý do chuyển giao / Ghi chú tranh chấp:</strong>
                      <p>{claim.escalateNote}</p>
                    </div>
                  </div>
                )}

                {/* Claimant & Proof */}
                <div className={styles.proofBox}>
                  <div className={styles.claimantHeader}>
                    <div>
                      <span className={styles.labelSmall}>Người gửi yêu cầu nhận lại</span>
                      <div className={styles.claimantName}>
                        <strong>{claim.claimantName}</strong>
                        {claim.claimantStudentId && (
                          <span className="badge badge-teal mono">MSSV: {claim.claimantStudentId}</span>
                        )}
                      </div>
                      <span className={styles.claimantEmail}>{claim.claimantEmail}</span>
                    </div>
                  </div>

                  <div className={styles.proofContent}>
                    <span className={styles.labelSmall}>Bằng chứng đối chiếu (ProofDescription)</span>
                    <p>{claim.proofDescription}</p>
                  </div>

                  {claim.proofAttachmentUrl && (
                    <div className={styles.proofMedia}>
                      <button
                        type="button"
                        className={styles.proofThumbBtn}
                        onClick={() => setPreviewImg(claim.proofAttachmentUrl || null)}
                      >
                        <img src={claim.proofAttachmentUrl} alt="Ảnh bằng chứng đính kèm" />
                        <span>Xem phóng to ảnh bằng chứng</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Unlocked Contact Panel when ACCEPTED */}
                {claim.status === 'ACCEPTED' && (
                  <div className={styles.contactUnlocked}>
                    <div className={styles.unlockHeader}>
                      <UnlockIcon size={16} />
                      <strong>Thông tin liên hệ đã mở khóa (Đối chiếu trao trả)</strong>
                    </div>
                    <div className={styles.contactGrid}>
                      <div>
                        <span className={styles.contactRole}>Người giữ đồ ({claim.postAuthorName})</span>
                        <div className={styles.contactLine}>
                          <PhoneIcon size={14} />{' '}
                          <a href={`tel:${claim.postAuthorPhone}`} className="mono">
                            {claim.postAuthorPhone || 'Chưa cập nhật'}
                          </a>
                        </div>
                        <div className={styles.contactLine}>
                          <MailIcon size={14} /> <span>{claim.postAuthorEmail}</span>
                        </div>
                      </div>
                      <div>
                        <span className={styles.contactRole}>Người nhận lại ({claim.claimantName})</span>
                        <div className={styles.contactLine}>
                          <PhoneIcon size={14} />{' '}
                          <a href={`tel:${claim.claimantPhone}`} className="mono">
                            {claim.claimantPhone || 'Chưa cập nhật'}
                          </a>
                        </div>
                        <div className={styles.contactLine}>
                          <MailIcon size={14} /> <span>{claim.claimantEmail}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Footer */}
                {claim.status === 'SUBMITTED' && (
                  <div className={styles.cardActions}>
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={() => setConfirmState({ claim, action: 'ACCEPTED' })}
                    >
                      <CheckCircleIcon size={16} />
                      <span>Chấp nhận &amp; Mở khóa SĐT</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => setConfirmState({ claim, action: 'REJECTED' })}
                    >
                      <XCircleIcon size={16} />
                      <span>Từ chối yêu cầu</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal */}
      <Modal
        isOpen={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        title={
          confirmState?.action === 'ACCEPTED'
            ? 'Xác nhận Chấp nhận yêu cầu nhận đồ'
            : 'Xác nhận Từ chối yêu cầu nhận đồ'
        }
        subtitle={confirmState ? `Claim #${confirmState.claim.claimId} — ${confirmState.claim.postTitle}` : undefined}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              autoFocus
              onClick={() => setConfirmState(null)}
            >
              Hủy
            </button>
            <button
              type="button"
              className={confirmState?.action === 'ACCEPTED' ? 'btn btn-success' : 'btn btn-danger'}
              disabled={processing}
              onClick={handleConfirmProcess}
            >
              {confirmState?.action === 'ACCEPTED' ? 'Xác nhận Chấp nhận' : 'Xác nhận Từ chối'}
            </button>
          </>
        }
      >
        {confirmState?.action === 'ACCEPTED' ? (
          <div className={styles.confirmBody}>
            <p>
              Khi chấp nhận yêu cầu của <strong>{confirmState.claim.claimantName}</strong>, hệ thống sẽ
              thực hiện đồng bộ theo <strong>BR-CLM-03 &amp; BR-CLM-04</strong>:
            </p>
            <ul className={styles.confirmList}>
              <li>Mở khóa số điện thoại liên hệ giữa người giữ đồ và người nhận lại.</li>
              <li>Chuyển trạng thái bài đăng sang <strong>Đã nhận đồ (CLAIMED)</strong>.</li>
              <li>Tự động từ chối các yêu cầu nhận đồ khác (nếu có) trên cùng bài đăng này.</li>
            </ul>
          </div>
        ) : (
          <div className={styles.confirmBody}>
            <p>
              Bạn chắc chắn muốn <strong>từ chối</strong> yêu cầu nhận đồ của{' '}
              <strong>{confirmState?.claim.claimantName}</strong>? Trạng thái bài đăng vẫn giữ nguyên để
              tiếp nhận bằng chứng chính xác hơn từ chủ sở hữu thực sự.
            </p>
          </div>
        )}
      </Modal>

      {/* Proof Image Lightbox Modal */}
      <Modal
        isOpen={Boolean(previewImg)}
        onClose={() => setPreviewImg(null)}
        title="Ảnh bằng chứng đính kèm"
        maxWidth={680}
      >
        {previewImg && <img src={previewImg} alt="Ảnh bằng chứng chi tiết" className={styles.lightboxImg} />}
      </Modal>
    </div>
  );
}
