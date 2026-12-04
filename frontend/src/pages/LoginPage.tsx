import { useState, useEffect, useRef, type FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';
import { GOOGLE_CLIENT_ID, ROUTES } from '@constants/index';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';
import styles from './LoginPage.module.css';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              type?: 'standard' | 'icon';
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              text?: string;
              shape?: 'rectangular' | 'pill' | 'circle' | 'square';
              logo_alignment?: 'left' | 'center';
              width?: string | number;
            }
          ) => void;
          prompt?: () => void;
        };
      };
    };
  }
}

export default function LoginPage() {
  const { loginWithGoogle, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [manualToken, setManualToken] = useState('');
  const googleBtnRef = useRef<HTMLDivElement>(null);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || ROUTES.HOME;

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Load Google Identity Services Script
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    const handleCredentialResponse = async (response: { credential: string }) => {
      try {
        setLoading(true);
        setErrorMsg(null);
        await loginWithGoogle(response.credential);
        navigate(from, { replace: true });
      } catch (err: unknown) {
        const error = err as { response?: { data?: { message?: string } }; message?: string };
        const msg = error.response?.data?.message || error.message || 'Đăng nhập Google thất bại. Vui lòng thử lại!';
        setErrorMsg(msg);
      } finally {
        setLoading(false);
      }
    };

    const scriptId = 'google-gsi-client';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;

    const initGoogle = () => {
      if (window.google?.accounts?.id && googleBtnRef.current) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse,
        });
        googleBtnRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          shape: 'rectangular',
          width: 320,
        });
      }
    };

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initGoogle;
      document.body.appendChild(script);
    } else {
      initGoogle();
    }
  }, [loginWithGoogle, navigate, from]);

  const handleManualSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!manualToken.trim()) return;

    try {
      setLoading(true);
      setErrorMsg(null);
      await loginWithGoogle(manualToken.trim());
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      const msg = error.response?.data?.message || error.message || 'Đăng nhập thất bại. Token không hợp lệ!';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Đăng nhập</h1>
        <p className={styles.subtitle}>
          Sử dụng tài khoản Google trường UTH (@uth.edu.vn) để truy cập hệ thống
        </p>
      </div>

      {errorMsg && (
        <div className={styles.errorBanner} role="alert">
          <span aria-hidden="true">⚠️</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-4)' }}>
          <LoadingSpinner />
        </div>
      )}

      <div className={styles.googleBtnWrapper}>
        <div ref={googleBtnRef} id="google-login-button" />
      </div>

      <div className={styles.divider}>
        <span>Hoặc kiểm thử với Google ID Token</span>
      </div>

      <form className={styles.manualBox} onSubmit={handleManualSubmit}>
        <label htmlFor="token-input" className={styles.manualLabel}>
          Google ID Token (dành cho môi trường test / dev):
        </label>
        <div className={styles.inputGroup}>
          <input
            id="token-input"
            type="text"
            className={styles.tokenInput}
            placeholder="Dán Google ID Token..."
            value={manualToken}
            onChange={e => setManualToken(e.target.value)}
            disabled={loading}
          />
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={loading || !manualToken.trim()}
          >
            Đăng nhập
          </button>
        </div>
      </form>

      <p className={styles.footerNote}>
        Hệ thống hỗ trợ sinh viên, giảng viên và cán bộ nhân viên UTH tìm kiếm và trao trả tài sản thất lạc an toàn, minh bạch.
      </p>
    </div>
  );
}
