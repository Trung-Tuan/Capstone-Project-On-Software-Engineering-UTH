import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { catalogService, postService } from '@services/clfsService';
import PostCard from '@components/common/PostCard/PostCard';
import {
  ArrowRightIcon,
  CategoryIcon,
  CheckCircleIcon,
  ClipboardListIcon,
  PlusIcon,
  SearchIcon,
  ShieldCheckIcon,
} from '@components/ui/Icons/Icons';
import type { CategoryInfo, LocationInfo, Post } from '@/types';
import styles from './HomePage.module.css';

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [locations, setLocations] = useState<LocationInfo[]>([]);
  const [keyword, setKeyword] = useState('');
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [counts, setCounts] = useState({ lost: 0, found: 0, returned: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [cats, locs, latest, lostRes, foundRes, retRes] = await Promise.all([
          catalogService.getCategories(),
          catalogService.getLocations(),
          postService.searchPosts({ page: 0, size: 6, sortBy: 'NEWEST' }),
          postService.searchPosts({ status: 'LOST', page: 0, size: 1 }),
          postService.searchPosts({ status: 'FOUND', page: 0, size: 1 }),
          postService.searchPosts({ status: 'RETURNED', page: 0, size: 1 }),
        ]);
        if (!active) return;
        setCategories(cats);
        setLocations(locs);
        setRecentPosts(latest.items);
        setCounts({
          lost: lostRes.totalElements,
          found: foundRes.totalElements,
          returned: retRes.totalElements,
        });
      } catch {
        // Keep clean empty state if backend is unreachable
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const processSteps = [
    {
      step: '01',
      title: 'Khai báo nhanh (< 2 phút)',
      desc: `Đăng nhập @ut.edu.vn, chọn sẵn ${categories.length} danh mục & ${locations.length} vị trí UTH, tải tối đa 3 ảnh tự động nén.`,
    },
    {
      step: '02',
      title: 'Kiểm duyệt & Tra cứu',
      desc: 'Tìm kiếm toàn văn tiếng Việt kết hợp 4 bộ lọc và sắp xếp với thời gian phản hồi dưới 1.5 giây.',
    },
    {
      step: '03',
      title: 'Xác minh quyền sở hữu',
      desc: 'Số điện thoại luôn được ẩn công khai. Người mất gửi bằng chứng sở hữu (Claim) để đối chiếu.',
    },
    {
      step: '04',
      title: 'Mở khóa liên lạc & Bàn giao',
      desc: 'Khi Claim được chấp nhận (ACCEPTED), SĐT hai bên mở khóa để hẹn trao trả an toàn tại trường.',
    },
  ];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = keyword.trim();
    navigate(q ? `${ROUTES.POSTS}?keyword=${encodeURIComponent(q)}` : ROUTES.POSTS);
  };

  return (
    <div className={styles.page}>
      {/* ── Hero Section ── */}
      <section className={styles.hero}>
        <div className={styles.heroPattern} aria-hidden="true" />
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroContent}>
            <div className={styles.eyebrow}>
              <ShieldCheckIcon size={15} />
              <span>Cổng thông tin chính thống • Trường ĐH Giao thông Vận tải TP.HCM</span>
            </div>

            <h1 className={styles.heroTitle}>
              Tìm lại đồ thất lạc nhanh chóng &amp;{' '}
              <span className={styles.heroAccent}>an toàn trong khuôn viên UTH</span>
            </h1>

            <p className={styles.heroDesc}>
              Tập trung toàn bộ tin báo mất đồ, nhặt được đồ và đồ lưu kho tại Phòng Bảo vệ / Phòng CTSV.
              Xác thực email <strong className="mono">@ut.edu.vn</strong> và bảo vệ số điện thoại cá nhân cho tới khi xác minh chủ sở hữu thành công.
            </p>

            {/* Quick Search Bar */}
            <search>
              <form className={styles.searchBar} onSubmit={handleQuickSearch} role="search">
                <SearchIcon size={20} className={styles.searchIcon} />
                <label htmlFor="home-search-input" className="visually-hidden">
                  Tìm kiếm đồ vật thất lạc
                </label>
                <input
                  id="home-search-input"
                  type="search"
                  maxLength={100}
                  className={styles.searchInput}
                  placeholder="Nhập tên đồ vật, mô tả hoặc phòng học (vd: AirPods, ví da, A201)..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-lg">
                  Tìm kiếm
                </button>
              </form>
            </search>

            {/* Primary CTAs */}
            <div className={styles.ctaRow}>
              <Link
                to={isAuthenticated ? `${ROUTES.POST_NEW}?type=LOST` : ROUTES.LOGIN}
                className="btn btn-danger"
              >
                <PlusIcon size={17} />
                Báo mất đồ (LOST)
              </Link>
              <Link
                to={isAuthenticated ? `${ROUTES.POST_NEW}?type=FOUND` : ROUTES.LOGIN}
                className="btn btn-success"
              >
                <PlusIcon size={17} />
                Báo nhặt được đồ (FOUND)
              </Link>
              <Link to={ROUTES.POSTS} className="btn btn-secondary">
                <ClipboardListIcon size={17} />
                Xem tất cả bài đăng
              </Link>
            </div>
          </div>

          {/* KPI Summary Card */}
          <div className={styles.statsPanel} aria-label="Thống kê nhanh hệ thống">
            <div className={styles.statCard}>
              <span className="badge badge-lost">Đang tìm (LOST)</span>
              <strong className={`${styles.statNumber} tabular-nums`}>{counts.lost}</strong>
              <span className={styles.statHint}>Tin báo mất đang hiển thị</span>
            </div>
            <div className={styles.statCard}>
              <span className="badge badge-found">Nhặt được (FOUND)</span>
              <strong className={`${styles.statNumber} tabular-nums`}>{counts.found}</strong>
              <span className={styles.statHint}>Đồ đang chờ chủ xác minh</span>
            </div>
            <div className={styles.statCard}>
              <span className="badge badge-returned">Đã hoàn trả</span>
              <strong className={`${styles.statNumber} tabular-nums`}>{counts.returned}</strong>
              <span className={styles.statHint}>Bàn giao thành công</span>
            </div>
            <div className={styles.statCard}>
              <span className="badge badge-teal">Khuôn viên UTH</span>
              <strong className={`${styles.statNumber} tabular-nums`}>{locations.length}</strong>
              <span className={styles.statHint}>Vị trí Tòa nhà &amp; Phòng học</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories Quick Filter ── */}
      <section className={`container ${styles.section}`} aria-labelledby="categories-heading">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="categories-heading" className={styles.sectionTitle}>Tra cứu nhanh theo Danh mục</h2>
            <p className={styles.sectionSub}>{categories.length} nhóm đồ vật chuẩn theo hệ thống UTH</p>
          </div>
          <Link to={ROUTES.POSTS} className={styles.sectionLink}>
            Mở bộ lọc đầy đủ <ArrowRightIcon size={16} />
          </Link>
        </div>

        <div className={styles.categoryGrid}>
          {categories.map((cat) => (
            <Link
              key={cat.categoryId}
              to={`${ROUTES.POSTS}?categoryId=${cat.categoryId}`}
              className={styles.categoryCard}
            >
              <span className={styles.categoryIconWrap}>
                <CategoryIcon icon={cat.icon} size={22} />
              </span>
              <span className={styles.categoryName}>{cat.categoryName}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Latest Public Posts ── */}
      <section className={`container ${styles.section}`} aria-labelledby="recent-heading">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="recent-heading" className={styles.sectionTitle}>Bài đăng mới nhất</h2>
            <p className={styles.sectionSub}>
              Hiển thị các bài đã kiểm duyệt công khai — số điện thoại người đăng luôn được ẩn bảo mật
            </p>
          </div>
          <Link to={ROUTES.POSTS} className={styles.sectionLink}>
            Xem tất cả <ArrowRightIcon size={16} />
          </Link>
        </div>

        {loading ? (
          <div className={styles.postsGrid}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: '320px', borderRadius: '12px' }} />
            ))}
          </div>
        ) : (
          <div className={styles.postsGrid}>
            {recentPosts.map((post) => (
              <PostCard key={post.postId} post={post} />
            ))}
          </div>
        )}
      </section>

      {/* ── 4-Step Workflow Explainer ── */}
      <section className={`container ${styles.section}`} aria-labelledby="workflow-heading">
        <div className={styles.workflowBox}>
          <div className={styles.workflowHeader}>
            <span className="badge badge-teal">
              <CheckCircleIcon size={13} /> Quy trình chuẩn CLFS v2.0
            </span>
            <h2 id="workflow-heading" className={styles.sectionTitle} style={{ marginTop: '0.5rem' }}>
              Minh bạch từ lúc khai báo đến khi trao trả
            </h2>
          </div>

          <div className={styles.stepsGrid}>
            {processSteps.map((item) => (
              <div key={item.step} className={styles.stepCard}>
                <span className={`${styles.stepNumber} mono`}>{item.step}</span>
                <h3 className={styles.stepTitle}>{item.title}</h3>
                <p className={styles.stepDesc}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
