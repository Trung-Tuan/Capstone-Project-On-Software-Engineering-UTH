import { useState } from 'react';
import { claimService } from '@services/claimService';
import type { Claim } from '@types';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';

export default function AdminClaimsPage() {
  const [postIdInput, setPostIdInput] = useState('');
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Process modal
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [actionType, setActionType] = useState<'ACCEPTED' | 'REJECTED'>('ACCEPTED');
  const [moderatorNote, setModeratorNote] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleSearchClaims = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!postIdInput.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    setSearched(true);
    try {
      const res = await claimService.getClaimsForPost(Number(postIdInput.trim()));
      setClaims(res || []);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setErrorMsg(error.message || 'Không thể tải danh sách yêu cầu của bài viết này.');
      setClaims([]);
    } finally {
      setLoading(false);
    }
  };

  const handleProcessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClaim) return;

    const claimId = selectedClaim.claimId || (selectedClaim as any).id;
    setActionLoading(true);
    try {
      await claimService.processClaim(Number(claimId), {
        status: actionType,
        moderatorNote: moderatorNote.trim() || undefined,
      });
      showToast(`Đã ${actionType === 'ACCEPTED' ? 'chấp thuận' : 'từ chối'} yêu cầu xác minh!`);
      setSelectedClaim(null);
      setModeratorNote('');
      await handleSearchClaims();
    } catch (err: unknown) {
      const error = err as { message?: string };
      showToast(`⚠️ Lỗi: ${error.message || 'Không thể xử lý yêu cầu.'}`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginBottom: 'var(--space-1)' }}>
          Quản lý yêu cầu nhận lại đồ (Claims)
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
          Kiểm tra các yêu cầu đối chiếu tài sản và phê duyệt quyền sở hữu cho bài đăng
        </p>
      </div>

      {toastMsg && (
        <div style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          background: '#0f172a',
          color: '#fff',
          padding: '12px 20px',
          borderRadius: '8px',
          zIndex: 9999,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
        }}>
          {toastMsg}
        </div>
      )}

      {/* Search by Post ID */}
      <form
        onSubmit={handleSearchClaims}
        style={{
          background: 'var(--bg-card, #fff)',
          border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '24px',
          display: 'flex',
          gap: '12px',
          alignItems: 'center'
        }}
      >
        <div style={{ flex: 1 }}>
          <label htmlFor="search-post-id" style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
            Nhập ID bài đăng để xem các yêu cầu Claim gửi tới bài đó:
          </label>
          <input
            id="search-post-id"
            type="number"
            placeholder="Ví dụ: 1, 2, 3..."
            value={postIdInput}
            onChange={e => setPostIdInput(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              fontSize: '14px'
            }}
          />
        </div>
        <button
          type="submit"
          disabled={loading || !postIdInput.trim()}
          style={{
            alignSelf: 'flex-end',
            padding: '10px 20px',
            background: 'var(--color-primary, #0284c7)',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          {loading ? 'Đang tra cứu…' : '🔍 Tra cứu Claims'}
        </button>
      </form>

      {errorMsg && (
        <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px' }}>
          ⚠️ {errorMsg}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-16)' }}>
          <LoadingSpinner />
        </div>
      ) : searched && claims.length === 0 ? (
        <div style={{
          background: 'var(--bg-card, #fff)',
          border: '1px dashed var(--border-color, #cbd5e1)',
          borderRadius: '12px',
          padding: '48px 24px',
          textAlign: 'center',
          color: 'var(--text-secondary)'
        }}>
          Bài đăng #{postIdInput} hiện chưa có yêu cầu Claim nào.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {claims.map(claim => {
            const isPending = claim.status === 'PENDING';
            return (
              <div
                key={claim.claimId || (claim as any).id}
                style={{
                  background: 'var(--bg-card, #fff)',
                  border: '1px solid var(--border-color, #e2e8f0)',
                  borderRadius: '12px',
                  padding: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '20px'
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 700,
                      background: claim.status === 'ACCEPTED' ? '#dcfce7' : (claim.status === 'REJECTED' ? '#fee2e2' : '#fef3c7'),
                      color: claim.status === 'ACCEPTED' ? '#15803d' : (claim.status === 'REJECTED' ? '#b91c1c' : '#b45309')
                    }}>
                      Trạng thái: {claim.status}
                    </span>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>
                      Gửi lúc: {new Date(claim.createdAt || '').toLocaleString('vi-VN')}
                    </span>
                  </div>

                  <div style={{ fontSize: '14px', marginBottom: '8px', lineHeight: 1.5 }}>
                    <strong>Mô tả bằng chứng:</strong> {claim.description}
                  </div>

                  {claim.contactPhone && (
                    <div style={{ fontSize: '13px', color: '#0369a1', marginBottom: '8px' }}>
                      📞 SĐT liên hệ: <strong>{claim.contactPhone}</strong>
                    </div>
                  )}

                  {claim.proofImages && claim.proofImages.length > 0 && (
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                      {claim.proofImages.map((img, idx) => (
                        <img key={idx} src={img} alt="Bằng chứng" style={{ width: '64px', height: '64px', borderRadius: '6px', objectFit: 'cover' }} />
                      ))}
                    </div>
                  )}

                  {claim.moderatorNote && (
                    <div style={{ fontSize: '12px', color: '#475569', background: '#f1f5f9', padding: '6px 12px', borderRadius: '4px', marginTop: '8px' }}>
                      Ghi chú: {claim.moderatorNote}
                    </div>
                  )}
                </div>

                {isPending && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => { setSelectedClaim(claim); setActionType('ACCEPTED'); }}
                      style={{
                        padding: '6px 14px',
                        background: '#10b981',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      ✓ Chấp thuận
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSelectedClaim(claim); setActionType('REJECTED'); }}
                      style={{
                        padding: '6px 14px',
                        background: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      ✕ Từ chối
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Process Modal */}
      {selectedClaim && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <form
            onSubmit={handleProcessSubmit}
            style={{
              background: '#fff',
              padding: '24px',
              borderRadius: '12px',
              maxWidth: '480px',
              width: '90%',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}
          >
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>
              {actionType === 'ACCEPTED' ? 'Chấp thuận yêu cầu nhận đồ' : 'Từ chối yêu cầu nhận đồ'}
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b' }}>
              {actionType === 'ACCEPTED'
                ? 'Khi chấp thuận, thông tin liên hệ và trao trả sẽ được chia sẻ an toàn với người gửi yêu cầu.'
                : 'Vui lòng cung cấp lý do từ chối để thông báo cho người gửi.'}
            </p>
            <textarea
              rows={3}
              value={moderatorNote}
              onChange={e => setModeratorNote(e.target.value)}
              placeholder="Ghi chú phản hồi cho người nhận (nơi hẹn lấy đồ hoặc lý do không khớp thông tin)..."
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                fontSize: '14px',
                fontFamily: 'inherit'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setSelectedClaim(null)}
                disabled={actionLoading}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  cursor: 'pointer'
                }}
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  background: actionType === 'ACCEPTED' ? '#10b981' : '#ef4444',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {actionLoading ? 'Đang xử lý…' : 'Xác nhận'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
