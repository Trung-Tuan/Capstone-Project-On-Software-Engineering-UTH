import { Outlet, Navigate } from 'react-router-dom';
import { ROUTES } from '@constants/index';
import { useAuth } from '@hooks/useAuth';
import styles from './AuthLayout.module.css';

export default function AuthLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if already logged in
  if (!isLoading && isAuthenticated) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return (
    <div className={styles.layout}>
      <div className={styles.background} aria-hidden="true">
        <div className={styles.orb1} />
        <div className={styles.orb2} />
        <div className={styles.grid} />
      </div>

      <div className={styles.card}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>🔍</div>
          <div className={styles.logoText}>
            <span className={styles.logoName}>Lost &amp; Found</span>
            <span className={styles.logoSub}>UTH – Đồ thất lạc</span>
          </div>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
