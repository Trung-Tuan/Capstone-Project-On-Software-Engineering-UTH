import { useEffect, useMemo, useState } from 'react';
import { catalogService } from '@services/clfsService';
import { CloseIcon, FilterIcon, SearchIcon } from '@components/ui/Icons/Icons';
import type { CategoryInfo, LocationInfo, PostFilterStatus, PostFilters } from '@/types';
import styles from './FilterSidebar.module.css';

interface FilterSidebarProps {
  filters: PostFilters;
  onFilterChange: (filters: PostFilters) => void;
  onReset: () => void;
  isDrawerOpen?: boolean;
  onDrawerClose?: () => void;
}

const STATUS_OPTIONS: Array<{ value: PostFilterStatus; label: string; tone: string }> = [
  { value: '',         label: 'Tất cả',      tone: 'all' },
  { value: 'LOST',     label: 'Mất đồ',      tone: 'lost' },
  { value: 'FOUND',    label: 'Nhặt được',   tone: 'found' },
  { value: 'RETURNED', label: 'Đã hoàn trả', tone: 'returned' },
];

export default function FilterSidebar({
  filters,
  onFilterChange,
  onReset,
  isDrawerOpen = false,
  onDrawerClose,
}: FilterSidebarProps) {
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
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const [local, setLocal] = useState<PostFilters>(filters);
  const [locSearch, setLocSearch] = useState('');
  const [dateError, setDateError] = useState('');

  useEffect(() => {
    setLocal(filters);
  }, [filters]);

  const todayStr = new Date().toISOString().slice(0, 10);

  const groupedLocations = useMemo(() => {
    const q = locSearch.trim().toLowerCase();
    const filtered = q
      ? locations.filter((l) =>
          `${l.buildingName} ${l.floor ?? ''} ${l.roomZone}`.toLowerCase().includes(q),
        )
      : locations;

    const groups = new Map<string, typeof locations>();
    filtered.forEach((loc) => {
      const arr = groups.get(loc.buildingName) ?? [];
      arr.push(loc);
      groups.set(loc.buildingName, arr);
    });
    return Array.from(groups.entries());
  }, [locations, locSearch]);

  const activeCount = [
    local.status,
    local.categoryId,
    local.locationId,
    local.fromDate,
    local.toDate,
  ].filter(Boolean).length;

  const validateDates = (fromDate?: string, toDate?: string): string => {
    if (fromDate && fromDate > todayStr) {
      return 'Ngày bắt đầu không được lớn hơn ngày hiện tại';
    }
    if (fromDate && toDate && fromDate > toDate) {
      return 'Ngày bắt đầu không được lớn hơn ngày kết thúc';
    }
    return '';
  };

  const applyImmediate = (next: PostFilters) => {
    const err = validateDates(next.fromDate, next.toDate);
    setDateError(err);
    setLocal(next);
    if (!err) {
      onFilterChange({ ...next, page: 0 });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateDates(local.fromDate, local.toDate);
    setDateError(err);
    if (err) return;
    onFilterChange({ ...local, page: 0 });
    onDrawerClose?.();
  };

  const handleReset = () => {
    setLocal({ keyword: filters.keyword, sortBy: filters.sortBy });
    setLocSearch('');
    setDateError('');
    onReset();
    onDrawerClose?.();
  };

  const content = (
    <search>
      <form className={styles.form} onSubmit={handleSubmit} aria-label="Bộ lọc bài đăng">
        <div className={styles.panelHeader}>
          <div className={styles.panelTitle}>
            <FilterIcon size={17} />
            <span>Bộ lọc kết hợp</span>
            {activeCount > 0 && <span className={styles.countBadge}>{activeCount}</span>}
          </div>
          {activeCount > 0 && (
            <button type="button" className={styles.resetLink} onClick={handleReset}>
              Xóa bộ lọc
            </button>
          )}
        </div>

        {/* Tiêu chí 1: Loại tin & Trạng thái */}
        <fieldset className={styles.section}>
          <legend className={styles.legend}>1. Loại tin &amp; Trạng thái</legend>
          <div className={styles.statusGrid}>
            {STATUS_OPTIONS.map((opt) => {
              const selected = (local.status ?? '') === opt.value;
              return (
                <button
                  key={opt.value || 'all'}
                  type="button"
                  aria-pressed={selected}
                  className={`${styles.chipBtn} ${selected ? styles[`active_${opt.tone}`] : ''}`}
                  onClick={() => applyImmediate({ ...local, status: opt.value || undefined })}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Tiêu chí 2: Danh mục đồ vật (6 danh mục chuẩn) */}
        <div className={styles.section}>
          <label htmlFor="filter-category" className={styles.legend}>
            2. Danh mục đồ vật
          </label>
          <select
            id="filter-category"
            className="form-select"
            value={local.categoryId ?? ''}
            onChange={(e) =>
              applyImmediate({
                ...local,
                categoryId: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          >
            <option value="">Tất cả danh mục ({categories.length})</option>
            {categories.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId}>
                {cat.categoryName}
              </option>
            ))}
          </select>
        </div>

        {/* Tiêu chí 3: Khu vực / Tòa nhà UTH (Searchable 61 vị trí) */}
        <div className={styles.section}>
          <label htmlFor="filter-location" className={styles.legend}>
            3. Khu vực / Tòa nhà UTH
          </label>
          <div className={styles.locSearchBox}>
            <SearchIcon size={15} className={styles.locSearchIcon} />
            <input
              type="search"
              className={styles.locSearchInput}
              placeholder="Lọc nhanh tòa nhà, phòng (vd: A201, Thư viện)..."
              value={locSearch}
              onChange={(e) => setLocSearch(e.target.value)}
              aria-label="Tìm nhanh địa điểm trong trường UTH"
            />
          </div>
          <select
            id="filter-location"
            className="form-select"
            value={local.locationId ?? ''}
            onChange={(e) =>
              applyImmediate({
                ...local,
                locationId: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          >
            <option value="">Tất cả khu vực ({locations.length} vị trí)</option>
            {groupedLocations.map(([building, items]) => (
              <optgroup key={building} label={building}>
                {items.map((loc) => (
                  <option key={loc.locationId} value={loc.locationId}>
                    {loc.floor ? `${loc.floor} — ${loc.roomZone}` : loc.roomZone}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Tiêu chí 4: Khoảng thời gian (Từ ngày - Đến ngày) */}
        <fieldset className={styles.section}>
          <legend className={styles.legend}>4. Khoảng thời gian</legend>
          <div className={styles.dateGrid}>
            <div className="form-field">
              <label htmlFor="filter-from-date" className={styles.subLabel}>
                Từ ngày
              </label>
              <input
                id="filter-from-date"
                type="date"
                max={todayStr}
                className="form-input"
                aria-invalid={Boolean(dateError)}
                value={local.fromDate ?? ''}
                onChange={(e) => applyImmediate({ ...local, fromDate: e.target.value || undefined })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="filter-to-date" className={styles.subLabel}>
                Đến ngày
              </label>
              <input
                id="filter-to-date"
                type="date"
                max={todayStr}
                className="form-input"
                aria-invalid={Boolean(dateError)}
                value={local.toDate ?? ''}
                onChange={(e) => applyImmediate({ ...local, toDate: e.target.value || undefined })}
              />
            </div>
          </div>
          {dateError && (
            <p className="form-error" role="alert" style={{ marginTop: '0.35rem' }}>
              {dateError}
            </p>
          )}
        </fieldset>

        <div className={styles.actions}>
          <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
            Áp dụng bộ lọc
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleReset}>
            Đặt lại
          </button>
        </div>
      </form>
    </search>
  );

  return (
    <>
      <aside className={styles.sidebar} aria-label="Bộ lọc tìm kiếm">
        {content}
      </aside>

      {isDrawerOpen && (
        <div className={styles.drawerBackdrop} onClick={onDrawerClose}>
          <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
            <div className={styles.drawerTop}>
              <strong>Bộ lọc nâng cao</strong>
              <button
                type="button"
                className={styles.drawerCloseBtn}
                onClick={onDrawerClose}
                aria-label="Đóng bộ lọc"
              >
                <CloseIcon size={18} />
              </button>
            </div>
            <div className={styles.drawerBody}>{content}</div>
          </div>
        </div>
      )}
    </>
  );
}

export function FilterTrigger({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button type="button" className={`btn btn-secondary ${styles.triggerBtn}`} onClick={onClick}>
      <FilterIcon size={17} />
      <span>Bộ lọc</span>
      {count > 0 && <span className={styles.countBadge}>{count}</span>}
    </button>
  );
}
