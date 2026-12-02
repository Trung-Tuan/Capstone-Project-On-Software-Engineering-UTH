import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import uthLogo from '@assets/uth-logo.png';
import { ROLE_LABELS, ROUTES } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import {
  ArrowLeftIcon,
  ChartBarIcon,
  ClipboardListIcon,
  CloseIcon,
  InboxIcon,
  LogOutIcon,
  MenuIcon,
  UsersIcon,
} from '@components/ui/Icons/Icons';
import styles from './AdminLayout.module.css';

const ADMIN_NAV = [
  { to: ROUTES.ADMIN,        label: 'Tổng quan & Hotspot', icon: ChartBarIcon,      end: true },
  { to: ROUTES.ADMIN_POSTS,  label: 'Kiểm duyệt & Lưu kho', icon: ClipboardListIcon, end: false },
  { to: ROUTES.ADMIN_CLAIMS, label: 'Claim tranh chấp',     icon: InboxIcon,         end: false },
  { to: ROUTES.ADMIN_USERS,  label: 'Danh mục & User',      icon: UsersIcon,         end: false },
] as const;

export default function AdminLayout() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />;
  if (!isAdmin) return <Navigate to={ROUTES.HOME} replace />;

  const handleLogout = () => {
    logout();
    showToast('Đã đăng xuất khỏi Cổng Quản trị', 'info');
    navigate(ROUTES.HOME);
  };

  const navContent = (
    <>
      <div className={styles.sidebarHeader}>
        <Link to={ROUTES.HOME} className={styles.brand} onClick={() => setSidebarOpen(false)}>
          <img src={uthLogo} alt="UTH" className={styles.logo} />
          <span className={styles.portalTag}>Cổng Quản trị CLFS</span>
        </Link>
        <button
          type="button"
          className={styles.closeMobileBtn}
          onClick={() => setSidebarOpen(false)}
          aria-label="Đóng thanh điều hướng"
        >
          <CloseIcon size={18} />
        </button>
      </div>

      {user && (
        <div className={styles.actorCard}>
          <div className={styles.actorName}>{user.fullName}</div>
          <div className={styles.actorMeta}>
            <span className="badge badge-teal">{ROLE_LABELS[user.role]}</span>
          </div>
        </div>
      )}

      <nav className={styles.nav} aria-label="Điều hướng Quản trị">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className={styles.sidebarFooter}>
        <Link to={ROUTES.HOME} className={styles.footerLink}>
          <ArrowLeftIcon size={16} />
          <span>Về cổng công khai</span>
        </Link>
        <button type="button" className={`${styles.footerLink} ${styles.logoutBtn}`} onClick={handleLogout}>
          <LogOutIcon size={16} />
          <span>Đăng xuất</span>
        </button>
      </div>
    </>
  );

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar} aria-label="Menu quản trị">
        {navContent}
      </aside>

      {sidebarOpen && (
        <div className={styles.mobileBackdrop} onClick={() => setSidebarOpen(false)}>
          <aside className={styles.mobileSidebar} onClick={(e) => e.stopPropagation()}>
            {navContent}
          </aside>
        </div>
      )}

      <div className={styles.main}>
        <div className={styles.topStripe} aria-hidden="true" />
        <header className={styles.mobileTopBar}>
          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setSidebarOpen(true)}
            aria-label="Mở menu quản trị"
          >
            <MenuIcon size={20} />
          </button>
          <span className={styles.mobileTitle}>Cổng Quản trị CLFS — UTH</span>
        </header>

        <main className={styles.content} id="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
