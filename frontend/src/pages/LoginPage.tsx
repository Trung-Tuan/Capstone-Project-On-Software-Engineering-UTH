import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GOOGLE_CLIENT_ID, ROLE_LABELS, ROUTES, isAdminRole } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import { authService } from '@services/clfsService';
import { AlertTriangleIcon, GoogleIcon, LockIcon, ShieldCheckIcon } from '@components/ui/Icons/Icons';
import styles from './LoginPage.module.css';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
          }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export default function LoginPage() {
  const { loginWithGoogle, loginDemoEmail, isLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [emailInput, setEmailInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const googleBtnRef = useRef<HTMLDivElement>(null);

  const demoAccounts = authService.getDemoAccounts();

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !googleBtnRef.current || !window.google?.accounts?.id) return;
    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: async (res) => {
        if (!res.credential) return;
        setErrorMsg('');
        try {
          const user = await loginWithGoogle(res.credential);
          showToast(`Chào mừng ${user.fullName} đã đăng nhập!`, 'success');
          navigate(isAdminRole(user.role) ? ROUTES.ADMIN : ROUTES.HOME);
        } catch (err) {
          setErrorMsg((err as { message?: string })?.message || 'Đăng nhập Google thất bại');
        }
      },
    });
    window.google.accounts.id.renderButton(googleBtnRef.current, {
      theme: 'outline',
      size: 'large',
      width: '100%',
      text: 'signin_with',
    });
  }, [loginWithGoogle, navigate, showToast]);

  const handleEmailSignIn = async (email: string) => {
    setErrorMsg('');
    if (!email.trim()) {
      setErrorMsg('Vui lòng nhập địa chỉ email trường (@ut.edu.vn hoặc @uth.edu.vn)');
      return;
    }
    try {
      const user = await loginDemoEmail(email);
      showToast(`Đăng nhập thành công (${ROLE_LABELS[user.role]})`, 'success', user.fullName);
      navigate(isAdminRole(user.role) ? ROUTES.ADMIN : ROUTES.HOME);
    } catch (err) {
      setErrorMsg((err as { message?: string })?.message || 'Không thể đăng nhập');
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.headingBlock}>
        <h1 className={styles.title}>Đăng nhập Google Trường UTH</h1>
        <p className={styles.subtitle}>
          Bắt buộc sử dụng tài khoản <strong className="mono">@ut.edu.vn</strong> hoặc{' '}
          <strong className="mono">@uth.edu.vn</strong>. Hệ thống tự động trích xuất Mã số sinh viên (MSSV) khi đăng nhập lần đầu.
        </p>
      </div>

      {errorMsg && (
        <div className="error-summary" role="alert">
          <div className={styles.errorRow}>
            <AlertTriangleIcon size={18} />
            <span>{errorMsg}</span>
          </div>
        </div>
      )}

      {/* Official Google Identity Services Button (when VITE_GOOGLE_CLIENT_ID configured) */}
      {GOOGLE_CLIENT_ID ? (
        <div ref={googleBtnRef} className={styles.googleSdkMount} />
      ) : (
        <form
          className={styles.form}
          onSubmit={(e) => {
            e.preventDefault();
            void handleEmailSignIn(emailInput);
          }}
        >
          <div className="form-field">
            <label htmlFor="login-school-email" className="form-label">
              Email trường học <span className="form-required">*</span>
            </label>
            <input
              id="login-school-email"
              type="email"
              required
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              className="form-input"
              placeholder="2251120001@ut.edu.vn"
              value={emailInput}
              onChange={(e) => {
                setEmailInput(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
            />
            <span className="form-hint">
              Thử nhập <code>@gmail.com</code> để kiểm tra quy tắc chặn email ngoài trường (HTTP 403 • Mã 1009).
            </span>
          </div>

          <button type="submit" className={`btn btn-primary btn-lg ${styles.googleBtn}`} disabled={isLoading}>
            <GoogleIcon size={19} />
            <span>{isLoading ? 'Đang xác thực...' : 'Tiếp tục với Google Trường (@ut.edu.vn)'}</span>
          </button>
        </form>
      )}

      {/* Quick Role Switcher for Testing all 5 RBAC Roles + Locked Account (SRS 2.2 & UC-03) */}
      <div className={styles.demoBox}>
        <div className={styles.demoHeader}>
          <ShieldCheckIcon size={15} />
          <span>Đăng nhập nhanh theo Vai trò RBAC (Chế độ Kiểm thử &amp; Demo)</span>
        </div>

        <div className={styles.demoGrid}>
          {demoAccounts.map((acc) => {
            const isLocked = acc.status === 'LOCKED';
            return (
              <button
                key={acc.userId}
                type="button"
                className={`${styles.demoCard} ${isLocked ? styles.demoLocked : ''}`}
                disabled={isLoading}
                onClick={() => void handleEmailSignIn(acc.email)}
              >
                <div className={styles.demoCardTop}>
                  <span className={`badge ${isLocked ? 'badge-rejected' : 'badge-teal'}`}>
                    {isLocked ? (
                      <>
                        <LockIcon size={11} /> LOCKED
                      </>
                    ) : (
                      ROLE_LABELS[acc.role]
                    )}
                  </span>
                  {acc.studentId && <span className={`${styles.demoMssv} mono`}>{acc.studentId}</span>}
                </div>
                <div className={styles.demoName}>{acc.fullName}</div>
                <div className={styles.demoEmail}>{acc.email}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
