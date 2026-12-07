import { useEffect, useMemo, useState } from 'react';
import { CAMPUSES } from '@constants/index';
import { catalogService } from '@services/clfsService';
import { CloseIcon, FilterIcon, SearchIcon } from '@components/ui/Icons/Icons';
import type { PostFilterStatus, PostFilters } from '@/types';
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
  const categories = catalogService.getCategories();
  const locations = catalogService.getLocations();

  const [local, setLocal] = useState<PostFilters>(filters);
  const [locSearch, setLocSearch] = useState('');
  const [dateError, setDateError] = useState('');

  useEffect(() => {
    setLocal(filters);
  }, [filters]);

  const todayStr = new Date().toISOString().slice(0, 10);

  const selectedCampus = useMemo(() => {
    if (local.locationId) {
      const loc = locations.find((l) => l.locationId === local.locationId);
      const match = CAMPUSES.find((c) => loc?.buildingName.startsWith(c.code));
      return match?.code ?? '';
    }
    if (local.buildingName) {
      const match = CAMPUSES.find((c) => local.buildingName?.startsWith(c.code));
      return match?.code ?? '';
    }
    return '';
  }, [local.locationId, local.buildingName, locations]);

  const availableBuildings = useMemo(() => {
    const set = new Set<string>();
    locations.forEach((loc) => {
      if (!selectedCampus || loc.buildingName.startsWith(selectedCampus)) {
        set.add(loc.buildingName);
      }
    });
    return Array.from(set);
  }, [locations, selectedCampus]);

  const selectedBuilding = useMemo(() => {
    if (local.locationId) {
      return locations.find((l) => l.locationId === local.locationId)?.buildingName ?? '';
    }
    if (local.buildingName && availableBuildings.includes(local.buildingName)) {
      return local.buildingName;
    }
    return '';
  }, [local.locationId, local.buildingName, locations, availableBuildings]);

  const filteredLocations = useMemo(() => {
    const q = locSearch.trim().toLowerCase();
    return locations.filter((l) => {
      if (selectedCampus && !l.buildingName.startsWith(selectedCampus)) return false;
      if (selectedBuilding && l.buildingName !== selectedBuilding) return false;
      if (q && !`${l.buildingName} ${l.floor ?? ''} ${l.roomZone}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [locations, selectedCampus, selectedBuilding, locSearch]);

  const groupedLocations = useMemo(() => {
    const groups = new Map<string, typeof locations>();
    filteredLocations.forEach((loc) => {
      const arr = groups.get(loc.buildingName) ?? [];
      arr.push(loc);
      groups.set(loc.buildingName, arr);
    });
    return Array.from(groups.entries());
  }, [filteredLocations]);

  const activeCount = [
    local.status,
    local.categoryId,
    local.locationId || local.buildingName,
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

        {/* Tiêu chí 2: Danh mục đồ vật (8 danh mục chuẩn) */}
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

        {/* Tiêu chí 3: Cơ sở / Tòa nhà & Phòng học UTH */}
        <div className={styles.section}>
          <label htmlFor="filter-campus" className={styles.legend}>
            3. Cơ sở / Tòa nhà &amp; Phòng học
          </label>

          <select
            id="filter-campus"
            className="form-select"
            aria-label="Chọn cơ sở UTH"
            value={selectedCampus}
            onChange={(e) => {
              const campusCode = e.target.value || undefined;
              applyImmediate({
                ...local,
                buildingName: campusCode,
                locationId: undefined,
              });
            }}
          >
            <option value="">Tất cả cơ sở ({CAMPUSES.length})</option>
            {CAMPUSES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name} ({c.address})
              </option>
            ))}
          </select>

          <select
            id="filter-building"
            className="form-select"
            aria-label="Chọn tòa nhà / khu vực"
            value={selectedBuilding}
            onChange={(e) => {
              const bName = e.target.value || undefined;
              applyImmediate({
                ...local,
                buildingName: bName ?? (selectedCampus || undefined),
                locationId: undefined,
              });
            }}
          >
            <option value="">Tất cả tòa nhà ({availableBuildings.length})</option>
            {availableBuildings.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <div className={styles.locSearchBox}>
            <SearchIcon size={15} className={styles.locSearchIcon} />
            <input
              type="search"
              className={styles.locSearchInput}
              placeholder="Lọc nhanh phòng, tầng (vd: B101, C305, Thư viện)..."
              value={locSearch}
              onChange={(e) => setLocSearch(e.target.value)}
              aria-label="Tìm nhanh địa điểm trong trường UTH"
            />
          </div>
          <select
            id="filter-location"
            className="form-select"
            aria-label="Chọn phòng học hoặc khu vực cụ thể"
            value={local.locationId ?? ''}
            onChange={(e) => {
              const locId = e.target.value ? Number(e.target.value) : undefined;
              applyImmediate({
                ...local,
                locationId: locId,
                buildingName: locId
                  ? undefined
                  : selectedBuilding || selectedCampus || undefined,
              });
            }}
          >
            <option value="">
              Tất cả phòng / vị trí ({filteredLocations.length})
            </option>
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
