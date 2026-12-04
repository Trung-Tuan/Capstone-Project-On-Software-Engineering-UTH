import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@constants/index';
import { postService } from '@services/postService';
import type { Post } from '@types';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';
import styles from './HomePage.module.css';

const FEATURES = [
  { icon: '🔍', title: 'Tìm kiếm nhanh', desc: 'Tìm đồ vật theo tên, danh mục, địa điểm và thời gian một cách nhanh chóng.' },
  { icon: '📮', title: 'Đăng bài dễ dàng', desc: 'Đăng bài về đồ vật bị mất hoặc tìm thấy chỉ trong vài bước đơn giản.' },
  { icon: '📬', title: 'Gửi yêu cầu Claim', desc: 'Gửi yêu cầu nhận lại đồ vật và theo dõi trạng thái xử lý.' },
  { icon: '🔒', title: 'Bảo mật & An toàn', desc: 'Đăng nhập bằng tài khoản Google trường, thông tin được bảo vệ.' },
];

function formatDate(dateStr: string) {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export default function HomePage() {
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalPostsCount, setTotalPostsCount] = useState<number>(0);

  useEffect(() => {
    let mounted = true;
    postService.getPosts({ size: 6, sortBy: 'NEWEST' })
      .then(res => {
        if (mounted) {
          setRecentPosts(res.items || []);
          setTotalPostsCount(res.totalElements ?? res.totalItems ?? 0);
        }
      })
      .catch(() => {
        // Fallback gracefully on network error
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  return (
    <div>
      {/* ── Hero ── */}
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroBackground} aria-hidden="true">
          <div className={styles.heroOrb1} />
          <div className={styles.heroOrb2} />
          <div className={styles.heroGrid} />
        </div>
        <div className={styles.heroContent}>
          <div className={styles.heroEyebrow}>
            <span>🏫</span> Trường Đại học Giao thông Vận tải TP.HCM
          </div>
          <h1 id="hero-title" className={styles.heroTitle}>
            Hệ thống quản lý{' '}
            <span className={styles.heroHighlight}>đồ thất lạc</span>{' '}
            trong trường
          </h1>
          <p className={styles.heroDesc}>
            Nền tảng kết nối sinh viên và nhân viên UTH – giúp bạn tìm lại
            đồ vật bị mất hoặc trao lại đồ cho người cần.
          </p>
          <div className={styles.heroCtas}>
            <Link to={ROUTES.POSTS} className={styles.ctaPrimary} id="hero-browse-btn">
              <span aria-hidden="true">📋</span> Xem danh sách
            </Link>
            <Link to={ROUTES.POST_NEW} className={styles.ctaSecondary} id="hero-post-btn">
              <span aria-hidden="true">✏️</span> Đăng tin ngay
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <div className={styles.statsBar} aria-label="Thống kê hệ thống">
        <div className={styles.statsInner}>
          {[
            { number: totalPostsCount > 0 ? `${totalPostsCount}+` : '100+', label: 'Bài đăng' },
            { number: '85%+', label: 'Đồ vật tìm lại' },
            { number: '3,000+', label: 'Sinh viên & Giảng viên UTH' },
          ].map(stat => (
            <div key={stat.label} className={styles.statItem}>
              <span className={styles.statNumber}>{stat.number}</span>
              <span className={styles.statLabel}>{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Recent Posts ── */}
      <section className={styles.section} aria-labelledby="recent-posts-title">
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 id="recent-posts-title" className={styles.sectionTitle}>
              Bài đăng mới nhất
            </h2>
            <Link to={ROUTES.POSTS} className={styles.sectionLink}>
              Xem tất cả <span aria-hidden="true">→</span>
            </Link>
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-8)' }}>
              <LoadingSpinner />
            </div>
          ) : recentPosts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-secondary)' }}>
              Chưa có bài đăng nào trên hệ thống.
            </div>
          ) : (
            <div className={styles.postsGrid}>
              {recentPosts.map(post => {
                const isLost = post.type === 'LOST';
                const hasImg = post.imageUrls && post.imageUrls.length > 0;
                return (
                  <Link
                    key={post.id}
                    to={`/posts/${post.id}`}
                    className={styles.postCard}
                    id={`home-post-card-${post.id}`}
                  >
                    <div className={styles.postCardImagePlaceholder} aria-hidden="true">
                      {hasImg ? (
                        <img
                          src={post.imageUrls![0]}
                          alt={post.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <span>{isLost ? '🔍' : '🎁'}</span>
                      )}
                    </div>
                    <div className={styles.postCardBody}>
                      <div className={styles.postCardMeta}>
                        <span
                          className={`badge ${isLost ? 'badge-lost' : 'badge-found'}`}
                        >
                          {isLost ? '🚨 Mất đồ' : '🎁 Nhặt được'}
                        </span>
                      </div>
                      <h3 className={styles.postCardTitle}>{post.title}</h3>
                      <p className={styles.postCardDesc}>{post.description}</p>
                      <div className={styles.postCardFooter}>
                        <span className={styles.postCardLocation}>
                          📍 {typeof post.location === 'object' && post.location !== null
                              ? `${(post.location as any).roomZone || ''} ${(post.location as any).buildingName || ''}`
                              : (post.location || 'Khuôn viên UTH')}
                        </span>
                        <span className={styles.postCardDate}>
                          🕐 {formatDate(post.date || post.incidentDate)}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── Features ── */}
      <section className={styles.features} aria-labelledby="features-title">
        <div className="container">
          <div className={styles.sectionHeader} style={{ justifyContent: 'center', textAlign: 'center' }}>
            <h2 id="features-title" className={styles.sectionTitle}>
              Tại sao dùng Lost &amp; Found UTH?
            </h2>
          </div>
          <div className={styles.featuresGrid}>
            {FEATURES.map(f => (
              <div key={f.title} className={styles.featureCard}>
                <span className={styles.featureIcon} aria-hidden="true">{f.icon}</span>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
