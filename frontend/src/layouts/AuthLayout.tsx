import { Link, Navigate, Outlet } from 'react-router-dom';
import uthLogo from '@assets/uth-logo.png';
import { ROUTES } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { ArrowLeftIcon } from '@components/ui/Icons/Icons';
import styles from './AuthLayout.module.css';

export default function AuthLayout() {
  const { isAuthenticated, isAdmin } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? ROUTES.ADMIN : ROUTES.HOME} replace />;
  }

  return (
    <div className={styles.layout}>
      <div className={styles.topStripe} aria-hidden="true" />
      <div className={styles.pattern} aria-hidden="true" />

      <div className={styles.topNav}>
        <Link to={ROUTES.HOME} className="btn btn-ghost btn-sm">
          <ArrowLeftIcon size={16} />
          Quay lại Trang chủ
        </Link>
      </div>

      <main className={styles.center}>
        <div className={styles.card}>
          <div className={styles.logoWrap}>
            <img src={uthLogo} alt="Trường Đại học Giao thông vận tải TP.HCM (UTH)" className={styles.logo} />
            <div className={styles.systemBadge}>Campus Lost &amp; Found System</div>
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
