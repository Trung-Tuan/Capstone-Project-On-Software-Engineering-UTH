import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PAGINATION, ROUTES, formatFloorLabel } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { catalogService, postService } from '@services/clfsService';
import FilterSidebar, { FilterTrigger } from '@components/common/FilterSidebar/FilterSidebar';
import { formatFloorDisplay } from '@components/common/CascadingLocationPicker/CascadingLocationPicker';
import PostCard from '@components/common/PostCard/PostCard';
import {
  CloseIcon,
  PlusIcon,
  SearchIcon,
} from '@components/ui/Icons/Icons';
import type { CategoryInfo, LocationInfo, PageResponse, Post, PostFilterStatus, PostFilters, PostSortBy } from '@/types';
import styles from './PostsPage.module.css';

function parseFiltersFromParams(sp: URLSearchParams): PostFilters {
  const status = (sp.get('status') as PostFilterStatus) || undefined;
  const catRaw = sp.get('categoryId');
  const locRaw = sp.get('locationId');
  const pageRaw = sp.get('page');
  const sortRaw = (sp.get('sortBy') as PostSortBy) || undefined;

  return {
    keyword: sp.get('keyword') || undefined,
    status,
    categoryId: catRaw ? Number(catRaw) : undefined,
    locationId: locRaw ? Number(locRaw) : undefined,
    buildingName: sp.get('buildingName') || undefined,
    floor: sp.get('floor') || undefined,
    fromDate: sp.get('fromDate') || undefined,
    toDate: sp.get('toDate') || undefined,
    sortBy: sortRaw,
    page: pageRaw ? Math.max(0, Number(pageRaw)) : PAGINATION.DEFAULT_PAGE,
    size: PAGINATION.DEFAULT_SIZE,
  };
}

export default function PostsPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [locations, setLocations] = useState<LocationInfo[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([catalogService.getCategories(), catalogService.getLocations()])
      .then(([cats, locs]) => {
        if (active) {
          setCategories(cats);
          setLocations(locs);
        }
      })
      .catch(() => {
        // Handled by main search error banner
      });
    return () => {
      active = false;
    };
  }, []);

  const filters = useMemo(() => parseFiltersFromParams(searchParams), [searchParams]);

  const [keywordInput, setKeywordInput] = useState(filters.keyword ?? '');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [result, setResult] = useState<PageResponse<Post> | null>(null);

  useEffect(() => {
    setKeywordInput(filters.keyword ?? '');
  }, [filters.keyword]);

  // 300ms Debounce on keyword input (SRS UC-01 Step 4)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = keywordInput.trim();
      const current = filters.keyword ?? '';
      if (trimmed !== current) {
        updateParams({ ...filters, keyword: trimmed || undefined, page: 0 });
      }
    }, 300);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keywordInput]);

  useEffect(() => {
    let active = true;
    async function runSearch() {
      setLoading(true);
      setError('');
      try {
        const res = await postService.searchPosts(filters);
        if (active) setResult(res);
      } catch (err) {
        if (active) {
          setError((err as { message?: string })?.message || 'Không thể tải danh sách bài đăng');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void runSearch();
    return () => {
      active = false;
    };
  }, [filters]);

  const updateParams = (next: PostFilters) => {
    const sp = new URLSearchParams();
    if (next.keyword) sp.set('keyword', next.keyword);
    if (next.status) sp.set('status', next.status);
    if (next.categoryId) sp.set('categoryId', String(next.categoryId));
    if (next.locationId) sp.set('locationId', String(next.locationId));
    if (next.buildingName) sp.set('buildingName', next.buildingName);
    if (next.floor) sp.set('floor', next.floor);
    if (next.fromDate) sp.set('fromDate', next.fromDate);
    if (next.toDate) sp.set('toDate', next.toDate);
    if (next.sortBy) sp.set('sortBy', next.sortBy);
    if (next.page && next.page > 0) sp.set('page', String(next.page));
    setSearchParams(sp, { replace: true });
  };

  const handleReset = () => {
    setKeywordInput('');
    setSearchParams({}, { replace: true });
  };

  const activeFilterCount = [
    filters.status,
    filters.categoryId,
    filters.locationId || filters.buildingName || filters.floor,
    filters.fromDate,
    filters.toDate,
  ].filter(Boolean).length;

  const activeChips: Array<{ label: string; onRemove: () => void }> = [];
  if (filters.keyword) {
    activeChips.push({
      label: `Từ khóa: "${filters.keyword}"`,
      onRemove: () => {
        setKeywordInput('');
        updateParams({ ...filters, keyword: undefined, page: 0 });
      },
    });
  }
  if (filters.status) {
    const statusMap: Record<string, string> = {
      LOST: 'Mất đồ (LOST)',
      FOUND: 'Nhặt được (FOUND)',
      RETURNED: 'Đã hoàn trả',
    };
    activeChips.push({
      label: `Trạng thái: ${statusMap[filters.status] ?? filters.status}`,
      onRemove: () => updateParams({ ...filters, status: undefined, page: 0 }),
    });
  }
  if (filters.categoryId) {
    const c = categories.find((x) => x.categoryId === filters.categoryId);
    activeChips.push({
      label: `Danh mục: ${c?.categoryName ?? filters.categoryId}`,
      onRemove: () => updateParams({ ...filters, categoryId: undefined, page: 0 }),
    });
  }
  if (filters.locationId || filters.buildingName || filters.floor) {
    let locLabel = '';
    if (filters.locationId) {
      const l = locations.find((x) => x.locationId === filters.locationId);
      locLabel = l
        ? [l.buildingName, l.floor ? formatFloorLabel(l.floor) : null, l.roomZone]
            .filter(Boolean)
            .join(' › ')
        : `#${filters.locationId}`;
    } else if (filters.buildingName && filters.floor) {
      locLabel = `${filters.buildingName} › ${formatFloorDisplay(filters.floor)}`;
    } else if (filters.buildingName) {
      locLabel = `Toàn bộ ${filters.buildingName}`;
    } else if (filters.floor) {
      locLabel = formatFloorDisplay(filters.floor);
    }

    activeChips.push({
      label: `Vị trí: ${locLabel}`,
      onRemove: () =>
        updateParams({
          ...filters,
          buildingName: undefined,
          floor: undefined,
          locationId: undefined,
          page: 0,
        }),
    });
  }
  if (filters.fromDate || filters.toDate) {
    activeChips.push({
      label: `Thời gian: ${filters.fromDate ?? '...'} → ${filters.toDate ?? '...'}`,
      onRemove: () => updateParams({ ...filters, fromDate: undefined, toDate: undefined, page: 0 }),
    });
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Tra cứu đồ thất lạc UTH</h1>
          <p className={styles.pageDesc}>
            Tìm kiếm Full-text trên tiêu đề &amp; mô tả, kết hợp 4 tiêu chí lọc chuẩn trường UTH.
          </p>
        </div>

        <div className={styles.headerActions}>
          <FilterTrigger count={activeFilterCount} onClick={() => setDrawerOpen(true)} />
          <Link to={isAuthenticated ? ROUTES.POST_NEW : ROUTES.LOGIN} className="btn btn-primary">
            <PlusIcon size={17} />
            Đăng tin mới
          </Link>
        </div>
      </div>

      {/* Top Search & Sort Toolbar (WF 01 positions 1 & 3) */}
      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <SearchIcon size={18} className={styles.searchIcon} />
          <label htmlFor="posts-keyword-input" className="visually-hidden">
            Tìm kiếm từ khóa bài đăng
          </label>
          <input
            id="posts-keyword-input"
            type="search"
            maxLength={100}
            className={styles.searchInput}
            placeholder="Tìm theo từ khóa (vd: AirPods, ví da, chìa khóa, A201)..."
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                e.preventDefault();
                updateParams({ ...filters, keyword: keywordInput.trim() || undefined, page: 0 });
              }
            }}
          />
          {keywordInput && (
            <button
              type="button"
              className={styles.clearInputBtn}
              onClick={() => {
                setKeywordInput('');
                updateParams({ ...filters, keyword: undefined, page: 0 });
              }}
              aria-label="Xóa từ khóa tìm kiếm"
            >
              <CloseIcon size={15} />
            </button>
          )}
        </div>

        <div className={styles.sortWrap}>
          <label htmlFor="posts-sort-select" className={styles.sortLabel}>
            Sắp xếp:
          </label>
          <select
            id="posts-sort-select"
            className={`form-select ${styles.sortSelect}`}
            value={filters.sortBy ?? (filters.keyword ? 'RELEVANCE' : 'NEWEST')}
            onChange={(e) =>
              updateParams({ ...filters, sortBy: e.target.value as PostSortBy, page: 0 })
            }
          >
            <option value="NEWEST">Mới nhất</option>
            <option value="OLDEST">Cũ nhất</option>
            <option value="RELEVANCE">Độ liên quan từ khóa</option>
          </select>
        </div>
      </div>

      <div className={styles.layout}>
        <FilterSidebar
          filters={filters}
          onFilterChange={updateParams}
          onReset={handleReset}
          isDrawerOpen={drawerOpen}
          onDrawerClose={() => setDrawerOpen(false)}
        />

        <div className={styles.main}>
          {/* Result Summary + Active Filter Chips */}
          <div className={styles.metaBar}>
            <div className={styles.metaCount} aria-live="polite">
              {loading ? (
                'Đang tìm kiếm bài đăng...'
              ) : (
                <>
                  Tìm thấy <strong className="tabular-nums">{result?.totalElements ?? 0}</strong> bài đăng
                  {result?.queryTimeMs !== undefined && (
                    <span className={`${styles.latencyBadge} mono`}>
                      {result.queryTimeMs} ms
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className={styles.chipsRow}>
              {activeChips.map((chip) => (
                <button key={chip.label} type="button" className={styles.activeChip} onClick={chip.onRemove}>
                  <span>{chip.label}</span>
                  <CloseIcon size={13} />
                </button>
              ))}
              <button type="button" className={styles.clearAllChip} onClick={handleReset}>
                Xóa tất cả
              </button>
            </div>
          )}

          {error && (
            <div className="error-summary" role="alert">
              <div className="error-summary-title">{error}</div>
            </div>
          )}

          {/* Post Grid / Loading / Empty State (SRS UC-01 E1) */}
          {loading ? (
            <div className={styles.grid}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: '320px', borderRadius: '12px' }} />
              ))}
            </div>
          ) : result && result.items.length > 0 ? (
            <>
              <div className={styles.grid}>
                {result.items.map((post) => (
                  <PostCard key={post.postId} post={post} />
                ))}
              </div>

              {result.totalPages > 1 && (
                <nav className={styles.pagination} aria-label="Phân trang bài đăng">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={!result.hasPrevious}
                    onClick={() => updateParams({ ...filters, page: result.page - 1 })}
                  >
                    Trang trước
                  </button>
                  <span className={`${styles.pageInfo} tabular-nums`}>
                    Trang <strong>{result.page + 1}</strong> / {result.totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={!result.hasNext}
                    onClick={() => updateParams({ ...filters, page: result.page + 1 })}
                  >
                    Trang sau
                  </button>
                </nav>
              )}
            </>
          ) : (
            <div className={styles.emptyState}>
              <SearchIcon size={40} className={styles.emptyIcon} />
              <h2 className={styles.emptyTitle}>
                Không tìm thấy bài đăng nào phù hợp với bộ lọc hiện tại
              </h2>
              <p className={styles.emptyDesc}>
                Hãy thử bỏ bớt điều kiện lọc hoặc tìm bằng từ khóa ngắn hơn (hệ thống hỗ trợ tìm từ đơn tiếng Việt như &ldquo;ví&rdquo;, &ldquo;thẻ&rdquo;, &ldquo;mũ&rdquo;).
              </p>
              <button type="button" className="btn btn-primary" onClick={handleReset}>
                Xóa bộ lọc
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
