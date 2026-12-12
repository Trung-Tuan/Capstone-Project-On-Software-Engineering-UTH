import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GOOGLE_CLIENT_ID, ROLE_LABELS, ROUTES, isAdminRole } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import { AlertTriangleIcon, CheckCircleIcon, GoogleIcon, ShieldCheckIcon } from '@components/ui/Icons/Icons';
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
  const { loginWithGoogle, isLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [errorMsg, setErrorMsg] = useState('');
  const [sdkReady, setSdkReady] = useState(false);
  const [sdkTimedOut, setSdkTimedOut] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    let cancelled = false;
    let attempts = 0;

    const mountGoogleButton = () => {
      if (cancelled || !googleBtnRef.current || !window.google?.accounts?.id) return false;
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (res) => {
          if (!res.credential) {
            setErrorMsg('Không nhận được Google ID Token từ Google Identity Services.');
            return;
          }
          setErrorMsg('');
          try {
            const user = await loginWithGoogle(res.credential);
            showToast(`Đăng nhập thành công (${ROLE_LABELS[user.role]})`, 'success', user.fullName);
            navigate(isAdminRole(user.role) ? ROUTES.ADMIN : ROUTES.HOME);
          } catch (err) {
            setErrorMsg((err as { message?: string })?.message || 'Đăng nhập Google thất bại');
          }
        },
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 360,
        text: 'signin_with',
        shape: 'rectangular',
        logo_alignment: 'left',
      });
      setSdkReady(true);
      return true;
    };

    if (mountGoogleButton()) return;

    const timer = window.setInterval(() => {
      attempts += 1;
      if (mountGoogleButton()) {
        window.clearInterval(timer);
      } else if (attempts >= 35) {
        window.clearInterval(timer);
        if (!cancelled) setSdkTimedOut(true);
      }
    }, 150);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [loginWithGoogle, navigate, showToast]);

  return (
    <div className={styles.wrap}>
      <div className={styles.headingBlock}>
        <h1 className={styles.title}>Đăng nhập Google Trường UTH</h1>
        <p className={styles.subtitle}>
          Hệ thống chỉ chấp nhận xác thực qua <strong>Google OAuth 2.0</strong> bằng tài khoản{' '}
          <strong className="mono">@ut.edu.vn</strong> hoặc <strong className="mono">@uth.edu.vn</strong>.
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

      {GOOGLE_CLIENT_ID ? (
        <div className={styles.oauthPanel}>
          <div ref={googleBtnRef} className={styles.googleSdkMount} />
          {!sdkReady && !sdkTimedOut && (
            <div className={styles.loadingHint}>
              <GoogleIcon size={18} />
              <span>Đang tải nút đăng nhập Google OAuth 2.0...</span>
            </div>
          )}
          {isLoading && (
            <div className={styles.loadingHint} role="status">
              <span>Đang xác thực Google ID Token với máy chủ Backend...</span>
            </div>
          )}
          {sdkTimedOut && !sdkReady && (
            <div className="error-summary" role="alert">
              <div className={styles.errorRow}>
                <AlertTriangleIcon size={18} />
                <span>
                  Không thể tải Google Identity Services SDK. Vui lòng kiểm tra kết nối mạng hoặc tắt
                  trình chặn script tới <code>accounts.google.com</code>.
                </span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className={styles.configWarning} role="alert">
          <div className={styles.configHeader}>
            <AlertTriangleIcon size={18} />
            <strong>Chưa cấu hình Google OAuth 2.0 Client ID</strong>
          </div>
          <p className={styles.configText}>
            Để bật đăng nhập Google OAuth 2.0, vui lòng thêm cùng một <strong>Web Client ID</strong> từ
            Google Cloud Console vào cả 2 file môi trường và khởi động lại FE/BE:
          </p>
          <ul className={styles.configList}>
            <li>
              <code>frontend/.env</code>: <code>VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com</code>
            </li>
            <li>
              <code>backend/.env</code>: <code>GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com</code>
            </li>
          </ul>
        </div>
      )}

      <div className={styles.policyBox}>
        <div className={styles.policyHeader}>
          <ShieldCheckIcon size={15} />
          <span>Cơ chế bảo mật OAuth 2.0 + JWT</span>
        </div>
        <ul className={styles.policyList}>
          <li>
            <CheckCircleIcon size={14} />
            <span>Không lưu mật khẩu sinh viên; xác thực trực tiếp chữ ký số và Audience từ Google.</span>
          </li>
          <li>
            <CheckCircleIcon size={14} />
            <span>Tự động tạo hồ sơ và trích xuất MSSV khi đăng nhập lần đầu bằng email trường.</span>
          </li>
          <li>
            <CheckCircleIcon size={14} />
            <span>Tự động từ chối email ngoài trường (@gmail.com — HTTP 403) và tài khoản bị khóa.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
