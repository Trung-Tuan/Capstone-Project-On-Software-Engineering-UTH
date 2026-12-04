import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import FilterSidebar, { FilterTrigger } from '@components/common/FilterSidebar/FilterSidebar';
import { postService } from '@services/postService';
import { POST_CATEGORIES, CAMPUS_LOCATIONS } from '@constants/index';
import type { PostFilters, Post } from '@types';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';
import styles from './PostsPage.module.css';

type SortOption = 'newest' | 'oldest' | 'title-asc' | 'title-desc';

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filters, setFilters] = useState<PostFilters>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // ── 1. Debounced Search ─────────────────────────────────
  const [searchInput, setSearchInput] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // ── 2. Sorting & Pagination ──────────────────────────────
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(12);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const gridTopRef = useRef<HTMLDivElement>(null);

  // Debounce search effect (350ms delay)
  useEffect(() => {
    setIsSearching(true);
    const timer = setTimeout(() => {
      setDebouncedKeyword(searchInput.trim());
      setIsSearching(false);
      setCurrentPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Sync keyword into filters
  useEffect(() => {
    setFilters(prev => ({ ...prev, keyword: debouncedKeyword || undefined }));
  }, [debouncedKeyword]);

  // Fetch posts from API
  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      let apiSort: 'NEWEST' | 'OLDEST' | 'RELEVANCE' | undefined;
      if (debouncedKeyword) {
        apiSort = 'RELEVANCE';
      } else if (sortBy === 'newest') {
        apiSort = 'NEWEST';
      } else if (sortBy === 'oldest') {
        apiSort = 'OLDEST';
      }

      const res = await postService.getPosts({
        keyword: debouncedKeyword || undefined,
        type: filters.type,
        status: filters.status,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        sortBy: apiSort,
        page: currentPage - 1,
        size: pageSize,
      });

      let items = res.items || [];
      // Client-side sorting fallback for title-asc / title-desc if selected
      if (sortBy === 'title-asc') {
        items = [...items].sort((a, b) => a.title.localeCompare(b.title, 'vi'));
      } else if (sortBy === 'title-desc') {
        items = [...items].sort((a, b) => b.title.localeCompare(a.title, 'vi'));
      }

      setPosts(items);
      const total = res.totalElements ?? res.totalItems ?? items.length;
      setTotalItems(total);
      setTotalPages(Math.max(1, res.totalPages || Math.ceil(total / pageSize)));
    } catch (err: unknown) {
      const error = err as { message?: string };
      setErrorMsg(error.message || 'Không thể tải danh sách bài đăng từ máy chủ.');
    } finally {
      setLoading(false);
    }
  }, [debouncedKeyword, filters.type, filters.status, filters.dateFrom, filters.dateTo, sortBy, currentPage, pageSize]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const activeFilterCount = [
    filters.type,
    filters.status,
    filters.category,
    filters.location,
    filters.dateFrom,
    filters.dateTo,
  ].filter(Boolean).length;

  const handleResetFilters = () => {
    setFilters({});
    setSearchInput('');
    setDebouncedKeyword('');
    setCurrentPage(1);
  };

  const handleFilterChange = (newFilters: PostFilters) => {
    setFilters(prev => ({
      ...newFilters,
      keyword: prev.keyword,
    }));
    setCurrentPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      gridTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const getLocationLabel = (val: string | any) => {
    if (typeof val === 'object' && val !== null) {
      return `${val.roomZone || ''} ${val.buildingName || ''}`.trim();
    }
    return CAMPUS_LOCATIONS.find(l => l.value === val)?.label || val;
  };

  const getCategoryLabel = (val: string | any) => {
    if (typeof val === 'object' && val !== null) {
      return val.categoryName || '';
    }
    return POST_CATEGORIES.find(c => c.value === val)?.label || val;
  };

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }, [currentPage, totalPages]);

  return (
    <div className={`container ${styles.pageContainer}`}>
      {/* ── Top Header ────────────────────────────────────── */}
      <div className={styles.pageHeader}>
        <div className={styles.titleArea}>
          <h1 className={styles.pageTitle}>Danh sách bài đăng</h1>
          <p className={styles.pageDesc}>
            Tìm kiếm đồ thất lạc và tin nhặt được đồ trong khuôn viên trường ĐH Giao thông Vận tải TP.HCM
          </p>
        </div>
      </div>

      {/* ── Thanh tìm kiếm từ khóa với Debounce ───────────── */}
      <div className={styles.searchSection} role="search">
        <span className={styles.searchIcon} aria-hidden="true">
          🔍
        </span>
        <input
          type="search"
          className={styles.searchInput}
          placeholder="Tìm theo tên đồ vật, mô tả, vị trí (VD: Ví da, Laptop, Bãi xe A)..."
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
          id="posts-search-input"
          autoComplete="off"
        />
        {isSearching && (
          <span className={styles.searchingSpinner}>Đang lọc…</span>
        )}
        {searchInput && (
          <button
            type="button"
            className={styles.clearSearchBtn}
            onClick={() => setSearchInput('')}
            aria-label="Xóa từ khóa tìm kiếm"
          >
            ✕
          </button>
        )}
      </div>

      <div className={styles.layout}>
        {/* ── BỘ LỌC ĐA NĂNG ── */}
        <FilterSidebar
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
          isDrawerOpen={drawerOpen}
          onDrawerClose={() => setDrawerOpen(false)}
        />

        {/* ── MAIN CONTENT ── */}
        <main className={styles.main} ref={gridTopRef}>
          {/* Controls bar */}
          <div className={styles.controlsBar}>
            <div className={styles.resultsCount}>
              <span>
                Tìm thấy{' '}
                <span className={styles.resultsHighlight}>{totalItems}</span> bài đăng
              </span>
              {debouncedKeyword && (
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  cho từ khóa "{debouncedKeyword}"
                </span>
              )}
            </div>

            <div className={styles.controlsRight}>
              <div className={styles.sortGroup}>
                <label htmlFor="posts-sort-select" className={styles.sortLabel}>
                  Sắp xếp:
                </label>
                <select
                  id="posts-sort-select"
                  className={styles.sortSelect}
                  value={sortBy}
                  onChange={e => {
                    setSortBy(e.target.value as SortOption);
                    setCurrentPage(1);
                  }}
                >
                  <option value="newest">🕒 Mới nhất</option>
                  <option value="oldest">⏳ Cũ nhất</option>
                  <option value="title-asc">🔤 Tên A → Z</option>
                  <option value="title-desc">🔤 Tên Z → A</option>
                </select>
              </div>

              <FilterTrigger
                count={activeFilterCount}
                onClick={() => setDrawerOpen(true)}
              />
            </div>
          </div>

          {/* Active tags */}
          {activeFilterCount > 0 && (
            <div className={styles.activeTagsRow}>
              <span className={styles.activeTagLabel}>Bộ lọc đang chọn:</span>

              {filters.type && (
                <span className={styles.filterTag}>
                  Loại: {filters.type === 'LOST' ? 'Mất đồ' : 'Nhặt được'}
                  <button
                    type="button"
                    className={styles.removeTagBtn}
                    onClick={() => handleFilterChange({ ...filters, type: undefined })}
                    aria-label="Xóa lọc loại bài"
                  >
                    ✕
                  </button>
                </span>
              )}

              {filters.category && (
                <span className={styles.filterTag}>
                  Danh mục: {getCategoryLabel(filters.category)}
                  <button
                    type="button"
                    className={styles.removeTagBtn}
                    onClick={() => handleFilterChange({ ...filters, category: undefined })}
                    aria-label="Xóa lọc danh mục"
                  >
                    ✕
                  </button>
                </span>
              )}

              {filters.location && (
                <span className={styles.filterTag}>
                  Vị trí: {getLocationLabel(filters.location)}
                  <button
                    type="button"
                    className={styles.removeTagBtn}
                    onClick={() => handleFilterChange({ ...filters, location: undefined })}
                    aria-label="Xóa lọc vị trí"
                  >
                    ✕
                  </button>
                </span>
              )}

              {filters.status && (
                <span className={styles.filterTag}>
                  Trạng thái: {filters.status === 'RESOLVED' ? 'Đã nhận lại' : 'Đang hoạt động'}
                  <button
                    type="button"
                    className={styles.removeTagBtn}
                    onClick={() => handleFilterChange({ ...filters, status: undefined })}
                    aria-label="Xóa lọc trạng thái"
                  >
                    ✕
                  </button>
                </span>
              )}

              <button
                type="button"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-primary)',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
                onClick={handleResetFilters}
              >
                Xóa tất cả
              </button>
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div style={{
              background: '#fee2e2',
              color: '#b91c1c',
              padding: 'var(--space-3) var(--space-4)',
              borderRadius: 'var(--radius-md)',
              marginBottom: 'var(--space-4)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>⚠️ {errorMsg}</span>
              <button
                type="button"
                onClick={fetchPosts}
                style={{
                  background: '#b91c1c',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  padding: '4px 12px',
                  cursor: 'pointer'
                }}
              >
                Thử lại
              </button>
            </div>
          )}

          {/* Grid Content */}
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-16)' }}>
              <LoadingSpinner />
            </div>
          ) : posts.length === 0 ? (
            <div className={styles.emptyCard}>
              <div className={styles.emptyIcon}>🔍</div>
              <h2 className={styles.emptyTitle}>Không tìm thấy bài đăng nào</h2>
              <p className={styles.emptyDesc}>
                Không có bài đăng nào khớp với từ khóa tìm kiếm hoặc các tiêu chí bộ lọc của bạn. Vui lòng thử tìm từ khóa khác hoặc xóa bớt bộ lọc.
              </p>
              <button
                type="button"
                className={styles.btnResetFilters}
                onClick={handleResetFilters}
              >
                🔄 Xóa tất cả bộ lọc
              </button>
            </div>
          ) : (
            <div className={styles.postsGrid}>
              {posts.map(post => {
                const isLost = post.type === 'LOST';
                const isResolved = post.status === 'RESOLVED' || post.status === 'CLAIMED';
                const hasImages = post.imageUrls && post.imageUrls.length > 0;
                const authorDispName = (post.author as any)?.fullName || (post.author as any)?.name || 'Sinh viên';
                const authorInitial = authorDispName.charAt(0).toUpperCase();

                return (
                  <Link
                    key={post.id}
                    to={`/posts/${post.id}`}
                    className={styles.postCard}
                    id={`post-card-${post.id}`}
                  >
                    {/* Hình ảnh */}
                    <div className={styles.cardImgWrap}>
                      {hasImages ? (
                        <img
                          src={post.imageUrls![0]}
                          alt={post.title}
                          className={styles.cardImg}
                          loading="lazy"
                        />
                      ) : (
                        <div className={styles.cardImgPlaceholder}>
                          <span className={styles.placeholderIcon}>📦</span>
                          <span className={styles.placeholderSub}>Không có ảnh</span>
                        </div>
                      )}

                      {/* NHÃN: "Mất đồ" (Đỏ) và "Nhặt được" (Xanh lá) */}
                      <div className={styles.badgeFloatTopLeft}>
                        {isLost ? (
                          <span className={styles.badgeLostRed}>
                            <span>🚨</span>
                            <span>Mất đồ</span>
                          </span>
                        ) : (
                          <span className={styles.badgeFoundGreen}>
                            <span>🎁</span>
                            <span>Nhặt được</span>
                          </span>
                        )}
                      </div>

                      {isResolved && (
                        <div className={styles.badgeResolvedOverlay}>
                          ✓ Đã nhận lại
                        </div>
                      )}
                    </div>

                    {/* Nội dung card */}
                    <div className={styles.cardBody}>
                      <h3 className={styles.cardTitle}>{post.title}</h3>

                      <div className={styles.cardMeta}>
                        <span>📍 {getLocationLabel(post.location)}</span>
                        <span>•</span>
                        <span>📅 {post.date}</span>
                      </div>
                    </div>

                    {/* Footer card */}
                    <div className={styles.cardFooter}>
                      <div className={styles.cardAuthor}>
                        {post.author?.avatarUrl ? (
                          <img
                            src={post.author.avatarUrl}
                            alt={authorDispName}
                            className={styles.authorAvatarSm}
                          />
                        ) : (
                          <div className={styles.authorInitialsSm}>
                            {authorInitial}
                          </div>
                        )}
                        <span className={styles.authorNameSm}>{authorDispName}</span>
                      </div>

                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {getCategoryLabel(post.category)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {/* ── PHÂN TRANG (PAGINATION) ────────────────────────── */}
          {totalPages > 1 && (
            <div className={styles.paginationWrapper}>
              <div className={styles.paginationInfo}>
                Trang {currentPage} / {totalPages} (Tổng số {totalItems} bài đăng)
              </div>

              <div className={styles.paginationRow}>
                <button
                  type="button"
                  className={styles.pageBtn}
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1 || loading}
                  aria-label="Trang trước"
                >
                  ← Trước
                </button>

                {pageNumbers.map(num => (
                  <button
                    key={num}
                    type="button"
                    className={`${styles.pageBtn} ${currentPage === num ? styles.activePageBtn : ''}`}
                    onClick={() => handlePageChange(num)}
                    disabled={loading}
                  >
                    {num}
                  </button>
                ))}

                <button
                  type="button"
                  className={styles.pageBtn}
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages || loading}
                  aria-label="Trang sau"
                >
                  Sau →
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
