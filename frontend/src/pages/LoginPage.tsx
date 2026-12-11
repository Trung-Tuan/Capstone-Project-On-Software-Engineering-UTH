import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GOOGLE_CLIENT_ID, ROLE_LABELS, ROUTES, isAdminRole } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import { AlertTriangleIcon, GoogleIcon, ShieldCheckIcon } from '@components/ui/Icons/Icons';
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
  const { loginWithGoogle, loginWithEmail, isLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [emailInput, setEmailInput] = useState('');
  const [fullNameInput, setFullNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const googleBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    let cancelled = false;
    let rendered = false;

    const tryInitGoogleButton = () => {
      if (cancelled || rendered || !googleBtnRef.current || !window.google?.accounts?.id) {
        return false;
      }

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

      const containerWidth = googleBtnRef.current.clientWidth || 360;
      const btnWidth = Math.min(Math.max(containerWidth, 240), 400);
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: btnWidth,
        text: 'signin_with',
      });
      rendered = true;
      return true;
    };

    if (tryInitGoogleButton()) return;

    const timer = window.setInterval(() => {
      if (tryInitGoogleButton()) {
        window.clearInterval(timer);
      }
    }, 150);

    const stopTimer = window.setTimeout(() => {
      window.clearInterval(timer);
    }, 15000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.clearTimeout(stopTimer);
    };
  }, [loginWithGoogle, navigate, showToast]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!emailInput.trim()) {
      setErrorMsg('Vui lòng nhập địa chỉ email trường (@ut.edu.vn hoặc @uth.edu.vn)');
      return;
    }
    try {
      const user = await loginWithEmail({
        email: emailInput.trim(),
        fullName: fullNameInput.trim() || undefined,
        phoneNumber: phoneInput.trim() || undefined,
      });
      showToast(`Đăng nhập thành công (${ROLE_LABELS[user.role]})`, 'success', user.fullName);
      navigate(isAdminRole(user.role) ? ROUTES.ADMIN : ROUTES.HOME);
    } catch (err) {
      setErrorMsg((err as { message?: string })?.message || 'Không thể đăng nhập vào máy chủ');
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.headingBlock}>
        <h1 className={styles.title}>Đăng nhập Cổng UTH CLFS</h1>
        <p className={styles.subtitle}>
          Bắt buộc sử dụng tài khoản <strong className="mono">@ut.edu.vn</strong> hoặc{' '}
          <strong className="mono">@uth.edu.vn</strong>. Hệ thống xác thực trực tiếp với cơ sở dữ liệu
          và tự động trích xuất Mã số sinh viên (MSSV) khi đăng nhập lần đầu.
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
      {GOOGLE_CLIENT_ID && <div ref={googleBtnRef} className={styles.googleSdkMount} />}

      {/* School Email Authentication directly against Backend + MariaDB User table */}
      <form className={styles.form} onSubmit={handleEmailSignIn}>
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
            Chỉ chấp nhận email đuôi <code>@ut.edu.vn</code> hoặc <code>@uth.edu.vn</code> (chặn email ngoài trường — HTTP 403).
          </span>
        </div>

        <div className="form-field">
          <label htmlFor="login-fullname" className="form-label">
            Họ và tên (tùy chọn khi đăng nhập lần đầu)
          </label>
          <input
            id="login-fullname"
            type="text"
            autoComplete="name"
            className="form-input"
            placeholder="VD: Nguyễn Minh Khôi"
            value={fullNameInput}
            onChange={(e) => setFullNameInput(e.target.value)}
            maxLength={150}
          />
        </div>

        <div className="form-field">
          <label htmlFor="login-phone" className="form-label">
            Số điện thoại liên hệ (ẩn công khai, chỉ mở khi Claim ACCEPTED)
          </label>
          <input
            id="login-phone"
            type="tel"
            autoComplete="tel"
            className="form-input"
            placeholder="VD: 0901234567"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            maxLength={20}
          />
        </div>

        <button type="submit" className={`btn btn-primary btn-lg ${styles.googleBtn}`} disabled={isLoading}>
          <GoogleIcon size={19} />
          <span>{isLoading ? 'Đang xác thực với máy chủ...' : 'Đăng nhập bằng Email Trường (@ut.edu.vn)'}</span>
        </button>
      </form>

      <div className={styles.demoBox}>
        <div className={styles.demoHeader}>
          <ShieldCheckIcon size={15} />
          <span>Kết nối trực tiếp cơ sở dữ liệu MariaDB (uth_find_db)</span>
        </div>
        <p className="form-hint">
          Tài khoản mới được lưu trực tiếp vào bảng <code>User</code> trên hệ thống. Vai trò quản trị
          (<code>ADMIN</code>, <code>SECURITY</code>, <code>SAC</code>) được phân quyền trực tiếp trong CSDL hoặc bởi Quản trị viên.
        </p>
      </div>
    </div>
  );
}
