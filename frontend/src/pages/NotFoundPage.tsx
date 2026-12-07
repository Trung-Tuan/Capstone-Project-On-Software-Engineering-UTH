import { Link } from 'react-router-dom';
import { ROUTES } from '@constants/index';
import { ArrowLeftIcon } from '@components/ui/Icons/Icons';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={`${styles.code} mono`}>404</div>
        <h1 className={styles.title}>Không tìm thấy trang yêu cầu</h1>
        <p className={styles.desc}>
          Đường dẫn bạn truy cập không tồn tại hoặc đã bị thay đổi trên hệ thống Lost &amp; Found UTH.
        </p>
        <Link to={ROUTES.HOME} className="btn btn-primary btn-lg">
          <ArrowLeftIcon size={18} />
          Quay về Trang chủ
        </Link>
      </div>
    </div>
  );
}
