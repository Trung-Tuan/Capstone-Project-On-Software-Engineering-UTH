import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import uthLogo from '@assets/uth-logo.png';
import { ROLE_LABELS, ROUTES } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import {
  ChartBarIcon,
  ClipboardListIcon,
  CloseIcon,
  InboxIcon,
  LogOutIcon,
  MenuIcon,
  PlusIcon,
  ShieldCheckIcon,
  UserIcon,
} from '@components/ui/Icons/Icons';
import styles from './Header.module.css';

export default function Header() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  const handleLogout = () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    logout();
    showToast('Đã đăng xuất khỏi hệ thống Lost & Found UTH', 'info');
    navigate(ROUTES.HOME);
  };

  const initials = user?.fullName
    ? user.fullName
        .split(' ')
        .filter(Boolean)
        .slice(-2)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
    : 'U';

  return (
    <>
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`} role="banner">
        <div className={styles.brandStripe} aria-hidden="true" />
        <div className={styles.inner}>
          {/* Official UTH Brand Logo */}
          <Link to={ROUTES.HOME} className={styles.brand} aria-label="Lost & Found UTH — Trang chủ">
            <img src={uthLogo} alt="Trường Đại học Giao thông vận tải TP.HCM (UTH)" className={styles.logoImg} />
            <span className={styles.divider} aria-hidden="true" />
            <span className={styles.portalMeta}>
              <span className={styles.portalName}>Lost &amp; Found</span>
              <span className={styles.portalSub}>Cổng Đồ Thất Lạc</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className={styles.nav} aria-label="Điều hướng chính">
            <NavLink
              to={ROUTES.POSTS}
              className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
            >
              <ClipboardListIcon size={17} />
              <span>Tra cứu đồ</span>
            </NavLink>

            {isAuthenticated && (
              <NavLink
                to={ROUTES.MY_CLAIMS}
                className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
              >
                <InboxIcon size={17} />
                <span>Yêu cầu Claim</span>
              </NavLink>
            )}

            {isAdmin && (
              <NavLink
                to={ROUTES.ADMIN}
                className={({ isActive }) =>
                  `${styles.navLink} ${styles.adminNavLink} ${isActive ? styles.active : ''}`
                }
              >
                <ShieldCheckIcon size={17} />
                <span>Cổng Quản trị</span>
              </NavLink>
            )}
          </nav>

          {/* Right Actions */}
          <div className={styles.right}>
            <Link
              to={isAuthenticated ? ROUTES.POST_NEW : ROUTES.LOGIN}
              className={`btn btn-primary ${styles.ctaBtn}`}
              id="header-create-post-btn"
            >
              <PlusIcon size={17} />
              <span>Đăng tin Mất/Nhặt</span>
            </Link>

            {isAuthenticated && user ? (
              <div className={styles.dropdownWrapper} ref={dropdownRef}>
                <button
                  type="button"
                  className={styles.avatarBtn}
                  onClick={() => setDropdownOpen((v) => !v)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                  aria-label={`Tài khoản của ${user.fullName}`}
                  id="header-user-menu-btn"
                >
                  <span className={styles.avatarCircle} aria-hidden="true">{initials}</span>
                  <span className={styles.userBrief}>
                    <span className={styles.userName}>{user.fullName}</span>
                    <span className={styles.userRole}>{ROLE_LABELS[user.role]}</span>
                  </span>
                </button>

                {dropdownOpen && (
                  <div className={styles.dropdown} role="menu">
                    <div className={styles.dropdownHeader}>
                      <div className={styles.dropdownName}>{user.fullName}</div>
                      <div className={styles.dropdownEmail}>{user.email}</div>
                      <div className={styles.dropdownTags}>
                        <span className="badge badge-teal">{ROLE_LABELS[user.role]}</span>
                        {user.studentId && <span className="badge badge-expired mono">{user.studentId}</span>}
                      </div>
                    </div>

                    <div className={styles.dropdownDivider} />

                    <Link
                      to={ROUTES.PROFILE}
                      className={styles.dropdownItem}
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <UserIcon size={16} />
                      <span>Hồ sơ &amp; Bài đăng của tôi</span>
                    </Link>

                    <Link
                      to={ROUTES.MY_CLAIMS}
                      className={styles.dropdownItem}
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <InboxIcon size={16} />
                      <span>Quản lý Yêu cầu Claim</span>
                    </Link>

                    {isAdmin && (
                      <Link
                        to={ROUTES.ADMIN}
                        className={styles.dropdownItem}
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <ChartBarIcon size={16} />
                        <span>Cổng Quản trị &amp; Kiểm duyệt</span>
                      </Link>
                    )}

                    <div className={styles.dropdownDivider} />

                    <button
                      type="button"
                      className={`${styles.dropdownItem} ${styles.dropdownDanger}`}
                      role="menuitem"
                      onClick={handleLogout}
                    >
                      <LogOutIcon size={16} />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to={ROUTES.LOGIN} className={`btn btn-secondary ${styles.loginBtn}`} id="header-login-btn">
                <UserIcon size={16} />
                <span>Đăng nhập UTH</span>
              </Link>
            )}

            <button
              type="button"
              className={styles.menuBtn}
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            >
              {mobileOpen ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className={styles.mobileBackdrop} onClick={closeMobile}>
          <nav
            className={styles.mobileDrawer}
            aria-label="Menu di động"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.mobileHeader}>
              <img src={uthLogo} alt="UTH" className={styles.mobileLogo} />
              <button type="button" onClick={closeMobile} className={styles.menuBtn} aria-label="Đóng menu">
                <CloseIcon size={20} />
              </button>
            </div>

            {isAuthenticated && user && (
              <div className={styles.mobileUserCard}>
                <span className={styles.avatarCircle} aria-hidden="true">{initials}</span>
                <div>
                  <div className={styles.dropdownName}>{user.fullName}</div>
                  <div className={styles.dropdownEmail}>{user.email}</div>
                  <span className="badge badge-teal" style={{ marginTop: '0.25rem' }}>
                    {ROLE_LABELS[user.role]}
                  </span>
                </div>
              </div>
            )}

            <div className={styles.mobileNavList}>
              <NavLink to={ROUTES.HOME} end className={styles.mobileLink} onClick={closeMobile}>
                Trang chủ
              </NavLink>
              <NavLink to={ROUTES.POSTS} className={styles.mobileLink} onClick={closeMobile}>
                <ClipboardListIcon size={18} />
                Tra cứu đồ thất lạc
              </NavLink>
              <NavLink
                to={isAuthenticated ? ROUTES.POST_NEW : ROUTES.LOGIN}
                className={styles.mobileLink}
                onClick={closeMobile}
              >
                <PlusIcon size={18} />
                Đăng tin Mất / Nhặt đồ
              </NavLink>
              {isAuthenticated && (
                <>
                  <NavLink to={ROUTES.MY_CLAIMS} className={styles.mobileLink} onClick={closeMobile}>
                    <InboxIcon size={18} />
                    Quản lý Yêu cầu Claim
                  </NavLink>
                  <NavLink to={ROUTES.PROFILE} className={styles.mobileLink} onClick={closeMobile}>
                    <UserIcon size={18} />
                    Hồ sơ &amp; Bài đăng của tôi
                  </NavLink>
                </>
              )}
              {isAdmin && (
                <NavLink to={ROUTES.ADMIN} className={styles.mobileLink} onClick={closeMobile}>
                  <ShieldCheckIcon size={18} />
                  Cổng Quản trị (/admin)
                </NavLink>
              )}
            </div>

            <div className={styles.mobileFooter}>
              {isAuthenticated ? (
                <button type="button" className="btn btn-danger" style={{ width: '100%' }} onClick={handleLogout}>
                  <LogOutIcon size={17} />
                  Đăng xuất
                </button>
              ) : (
                <Link
                  to={ROUTES.LOGIN}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={closeMobile}
                >
                  Đăng nhập bằng Google trường (@ut.edu.vn)
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
