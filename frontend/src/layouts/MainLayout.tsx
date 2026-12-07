import { Link, Outlet } from 'react-router-dom';
import uthLogo from '@assets/uth-logo.png';
import Header from '@components/common/Header/Header';
import { ROUTES } from '@constants/index';
import styles from './MainLayout.module.css';

export default function MainLayout() {
  return (
    <div className={styles.layout}>
      <a href="#main-content" className="skip-link">
        Chuyển tới nội dung chính
      </a>

      <Header />

      <main id="main-content" className={styles.main} role="main">
        <Outlet />
      </main>

      <footer className={styles.footer} role="contentinfo">
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <img src={uthLogo} alt="Trường Đại học Giao thông vận tải TP.HCM (UTH)" className={styles.footerLogo} />
            <p className={styles.footerDesc}>
              Hệ thống Tìm kiếm Đồ thất lạc trong Trường học (CLFS v2.0) — Kênh thông tin chính thống của Trường Đại học Giao thông vận tải TP.HCM.
            </p>
          </div>

          <div className={styles.footerCols}>
            <div>
              <h2 className={styles.footerHeading}>Tra cứu &amp; Đăng tin</h2>
              <ul className={styles.footerList}>
                <li><Link to={ROUTES.POSTS}>Danh sách đồ thất lạc</Link></li>
                <li><Link to={`${ROUTES.POSTS}?status=LOST`}>Tin cần tìm (Mất đồ)</Link></li>
                <li><Link to={`${ROUTES.POSTS}?status=FOUND`}>Tin nhặt được đồ</Link></li>
                <li><Link to={ROUTES.POST_NEW}>Đăng tin Mất / Nhặt đồ</Link></li>
              </ul>
            </div>

            <div>
              <h2 className={styles.footerHeading}>Hỗ trợ &amp; Lưu kho UTH</h2>
              <ul className={styles.footerList}>
                <li>Phòng Bảo vệ: Tầng trệt Tòa A (CS1)</li>
                <li>Phòng CTSV (SAC): Tầng 1 Tòa A (CS1)</li>
                <li>Xác thực: Email @ut.edu.vn / @uth.edu.vn</li>
              </ul>
            </div>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <div className={styles.footerBottomInner}>
            <span>© {new Date().getFullYear()} Campus Lost &amp; Found System — UTH.</span>
            <span>Bảo mật quyền riêng tư: Ẩn số điện thoại cá nhân trên dữ liệu công khai.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
