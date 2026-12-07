import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ROUTES, formatDateTimeVN } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import { claimService } from '@services/clfsService';
import Modal from '@components/ui/Modal/Modal';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  InboxIcon,
  MailIcon,
  PhoneIcon,
  ShieldCheckIcon,
  UnlockIcon,
  XCircleIcon,
} from '@components/ui/Icons/Icons';
import type { ClaimRequest } from '@/types';
import styles from './MyClaimsPage.module.css';

const CLAIM_STATUS_MAP = {
  SUBMITTED: { label: 'Chờ xét duyệt', badge: 'badge-pending' },
  ACCEPTED:  { label: 'Đã chấp nhận (ACCEPTED)', badge: 'badge-found' },
  REJECTED:  { label: 'Đã từ chối', badge: 'badge-rejected' },
} as const;

export default function MyClaimsPage() {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'incoming' | 'submitted'>('incoming');
  const [incoming, setIncoming] = useState<ClaimRequest[]>([]);
  const [submitted, setSubmitted] = useState<ClaimRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [pendingAction, setPendingAction] = useState<{
    claim: ClaimRequest;
    action: 'ACCEPTED' | 'REJECTED' | 'ESCALATE';
  } | null>(null);
  const [escalateNote, setEscalateNote] = useState('');
  const [busy, setBusy] = useState(false);

  const loadClaims = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [inc, sub] = await Promise.all([
        claimService.getIncomingClaimsForAuthor(user.userId),
        claimService.getMySubmittedClaims(user.userId),
      ]);
      setIncoming(inc);
      setSubmitted(sub);
      if (inc.length === 0 && sub.length > 0) setTab('submitted');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadClaims();
  }, [loadClaims]);

  if (!isAuthenticated || !user) return <Navigate to={ROUTES.LOGIN} replace />;

  const executeDecision = async () => {
    if (!pendingAction) return;
    setBusy(true);
    try {
      await claimService.processClaim(
        pendingAction.claim.claimId,
        pendingAction.action,
        user,
        escalateNote,
      );
      const msgs = {
        ACCEPTED: 'Đã chấp nhận yêu cầu! Thông tin liên lạc (SĐT & Email) đã được mở khóa và các Claim khác của bài này đã tự động đóng.',
        REJECTED: 'Đã từ chối yêu cầu nhận đồ. Bài đăng vẫn tiếp tục hiển thị để chờ chủ nhân thực sự.',
        ESCALATE: 'Đã chuyển yêu cầu sang Ban quản trị (Bảo vệ / Phòng CTSV) để hỗ trợ xác minh tranh chấp.',
      };
      showToast(msgs[pendingAction.action], pendingAction.action === 'ACCEPTED' ? 'success' : 'info');
      setPendingAction(null);
      setEscalateNote('');
      await loadClaims();
    } catch (err) {
      showToast((err as { message?: string })?.message || 'Không thể xử lý yêu cầu', 'error');
    } finally {
      setBusy(false);
    }
  };

  const activeList = tab === 'incoming' ? incoming : submitted;

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Quản lý Yêu cầu Nhận lại đồ (Claim)</h1>
          <p className={styles.subtitle}>
            Đối chiếu bằng chứng xác minh, chấp nhận mở khóa thông tin liên lạc hoặc theo dõi trạng thái yêu cầu bạn đã gửi.
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className={styles.tabs} role="tablist" aria-label="Phân loại yêu cầu Claim">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'incoming'}
          className={`${styles.tabBtn} ${tab === 'incoming' ? styles.tabActive : ''}`}
          onClick={() => setTab('incoming')}
        >
          Yêu cầu gửi tới bài của tôi
          <span className={styles.tabCount}>{incoming.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'submitted'}
          className={`${styles.tabBtn} ${tab === 'submitted' ? styles.tabActive : ''}`}
          onClick={() => setTab('submitted')}
        >
          Yêu cầu tôi đã gửi
          <span className={styles.tabCount}>{submitted.length}</span>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : activeList.length === 0 ? (
        <div className={styles.empty}>
          <InboxIcon size={40} className={styles.emptyIcon} />
          <h2>Chưa có yêu cầu nhận đồ nào trong mục này</h2>
          <p>
            {tab === 'incoming'
              ? 'Khi có sinh viên gửi yêu cầu xác minh trên bài Nhặt được (FOUND) của bạn, yêu cầu sẽ xuất hiện tại đây.'
              : 'Tìm thấy món đồ của bạn trên trang Tra cứu? Hãy nhấn "Tôi là chủ sở hữu / Gửi yêu cầu nhận đồ".'}
          </p>
          <Link to={ROUTES.POSTS} className="btn btn-primary">
            Đi tới trang Tra cứu đồ
          </Link>
        </div>
      ) : (
        <div className={styles.list}>
          {activeList.map((claim) => {
            const st = CLAIM_STATUS_MAP[claim.status];
            const isIncoming = tab === 'incoming';
            return (
              <article key={claim.claimId} className={styles.card}>
                <div className={styles.cardTop}>
                  <div className={styles.cardBadges}>
                    <span className="badge badge-expired mono">CLAIM #{claim.claimId}</span>
                    <span className={`badge ${st.badge}`}>{st.label}</span>
                    {claim.escalatedToAdmin && (
                      <span className="badge badge-teal">
                        <ShieldCheckIcon size={12} /> Đã chuyển Ban quản trị hỗ trợ
                      </span>
                    )}
                  </div>
                  <span className={`${styles.timestamp} tabular-nums`}>
                    Gửi lúc: {formatDateTimeVN(claim.createdAt)}
                  </span>
                </div>

                <Link to={`/posts/${claim.postId}`} className={styles.postLink}>
                  {claim.postTitle}
                </Link>
                <div className={styles.subInfo}>
                  <span>Vị trí: {claim.postLocationLabel}</span>
                  <span>
                    {isIncoming
                      ? `Người gửi Claim: ${claim.claimantName} (${claim.claimantStudentId || claim.claimantEmail})`
                      : `Người nhặt đồ: ${claim.postAuthorName}`}
                  </span>
                </div>

                <div className={styles.proofBox}>
                  <div className={styles.proofLabel}>Nội dung bằng chứng xác minh (ProofDescription):</div>
                  <p className={styles.proofText}>{claim.proofDescription}</p>
                  {claim.proofAttachmentUrl && (
                    <div className={styles.proofThumbWrap}>
                      <img
                        src={claim.proofAttachmentUrl}
                        alt="Ảnh minh chứng sở hữu"
                        className={styles.proofThumb}
                      />
                    </div>
                  )}
                </div>

                {/* Green Contact Unlock Box (SRS Mục 6.3 / BR-CLM-04) — ONLY on ACCEPTED */}
                {claim.status === 'ACCEPTED' && (
                  <div className={styles.unlockBox}>
                    <div className={styles.unlockTitle}>
                      <UnlockIcon size={18} />
                      <span>Thông tin liên lạc đã được mở khóa (Claim ACCEPTED)</span>
                    </div>
                    <div className={styles.unlockGrid}>
                      <div className={styles.contactCol}>
                        <div className={styles.contactRole}>Người nhặt đồ (Tác giả bài đăng)</div>
                        <strong>{claim.postAuthorName}</strong>
                        <span><MailIcon size={14} /> {claim.postAuthorEmail}</span>
                        <span><PhoneIcon size={14} /> <strong className="mono">{claim.postAuthorPhone ?? '0901234567'}</strong></span>
                      </div>
                      <div className={styles.contactCol}>
                        <div className={styles.contactRole}>Chủ sở hữu (Người gửi Claim)</div>
                        <strong>{claim.claimantName}</strong>
                        <span><MailIcon size={14} /> {claim.claimantEmail}</span>
                        <span><PhoneIcon size={14} /> <strong className="mono">{claim.claimantPhone ?? '0918765432'}</strong></span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Author Decision Controls (FR-CLM-04) */}
                {isIncoming && claim.status === 'SUBMITTED' && (
                  <div className={styles.actionRow}>
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={() => setPendingAction({ claim, action: 'ACCEPTED' })}
                    >
                      <CheckCircleIcon size={16} /> Chấp nhận &amp; Mở khóa SĐT
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => setPendingAction({ claim, action: 'REJECTED' })}
                    >
                      <XCircleIcon size={16} /> Từ chối
                    </button>
                    {!claim.escalatedToAdmin && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setPendingAction({ claim, action: 'ESCALATE' })}
                      >
                        <AlertTriangleIcon size={16} /> Chuyển Ban quản trị xử lý
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal */}
      <Modal
        isOpen={Boolean(pendingAction)}
        onClose={() => {
          setPendingAction(null);
          setEscalateNote('');
        }}
        title={
          pendingAction?.action === 'ACCEPTED'
            ? 'Xác nhận Chấp nhận Yêu cầu (ACCEPTED)'
            : pendingAction?.action === 'REJECTED'
              ? 'Xác nhận Từ chối Yêu cầu (REJECTED)'
              : 'Chuyển Ban quản trị (Bảo vệ / CTSV) xử lý'
        }
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              autoFocus
              onClick={() => {
                setPendingAction(null);
                setEscalateNote('');
              }}
            >
              Hủy
            </button>
            <button
              type="button"
              className={`btn ${
                pendingAction?.action === 'ACCEPTED'
                  ? 'btn-success'
                  : pendingAction?.action === 'REJECTED'
                    ? 'btn-danger'
                    : 'btn-primary'
              }`}
              disabled={busy}
              onClick={executeDecision}
            >
              {busy ? 'Đang xử lý...' : 'Xác nhận'}
            </button>
          </>
        }
      >
        {pendingAction?.action === 'ACCEPTED' && (
          <p style={{ fontSize: 'var(--font-size-sm)' }}>
            Khi chấp nhận yêu cầu của <strong>{pendingAction.claim.claimantName}</strong>, hệ thống sẽ tự động:
            (1) Mở khóa Số điện thoại &amp; Email của hai bên, (2) Chuyển bài đăng sang <strong>CLAIMED</strong>, và
            (3) Từ chối toàn bộ các Claim đang chờ khác trên cùng bài đăng (BR-CLM-03).
          </p>
        )}
        {pendingAction?.action === 'REJECTED' && (
          <p style={{ fontSize: 'var(--font-size-sm)' }}>
            Từ chối yêu cầu của <strong>{pendingAction.claim.claimantName}</strong>? Bài đăng của bạn vẫn tiếp tục ở trạng thái <strong>APPROVED</strong> để nhận các yêu cầu khác.
          </p>
        )}
        {pendingAction?.action === 'ESCALATE' && (
          <div className="form-field">
            <label htmlFor="escalate-note" className="form-label">
              Ghi chú gửi Đội Bảo vệ / Phòng CTSV (tùy chọn)
            </label>
            <textarea
              id="escalate-note"
              className="form-textarea"
              placeholder="Ví dụ: Có 2 bạn cùng mô tả giống nhau, nhờ Phòng CTSV hỗ trợ đối chiếu thực tế..."
              value={escalateNote}
              onChange={(e) => setEscalateNote(e.target.value)}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
