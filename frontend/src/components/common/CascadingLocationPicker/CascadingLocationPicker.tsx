import { useMemo } from 'react';
import { formatFloorLabel } from '@constants/index';
import { BuildingIcon, CloseIcon, MapPinIcon } from '@components/ui/Icons/Icons';
import type { LocationInfo } from '@/types';
import styles from './CascadingLocationPicker.module.css';

export const NULL_FLOOR_VALUE = '__NONE__';
export const NULL_FLOOR_LABEL = 'Khu vực chung / Không phân tầng';

export interface LocationSelection {
  buildingName?: string;
  floor?: string;
  locationId?: number;
}

interface CascadingLocationPickerProps {
  locations: LocationInfo[];
  mode: 'filter' | 'select';
  value: LocationSelection;
  onChange: (next: LocationSelection) => void;
  idPrefix?: string;
  required?: boolean;
  invalid?: boolean;
  disabled?: boolean;
}

export function normalizeFloorKey(floor?: string | null): string {
  const trimmed = floor?.trim();
  return trimmed ? trimmed : NULL_FLOOR_VALUE;
}

export function formatFloorDisplay(floorKey?: string | null): string {
  if (!floorKey || floorKey === NULL_FLOOR_VALUE) return NULL_FLOOR_LABEL;
  return formatFloorLabel(floorKey);
}

function buildingSortRank(name: string): [number, string] {
  // Prioritize "Tòa A".."Tòa L" first, then other campus zones
  const isTower = /^tòa\s/i.test(name.trim());
  return [isTower ? 0 : 1, name];
}

function floorSortRank(floorKey: string): [number, number, string] {
  if (floorKey === NULL_FLOOR_VALUE) return [3, 999, floorKey];
  const lower = floorKey.trim().toLowerCase();
  if (lower === 'trệt' || lower.includes('trệt')) return [0, 0, floorKey];
  if (/^\d+$/.test(lower)) return [1, Number(lower), floorKey];
  const numMatch = lower.match(/tầng\s*(\d+)/);
  if (numMatch) return [1, Number(numMatch[1]), floorKey];
  if (lower.includes('ngoài trời')) return [2, 0, floorKey];
  return [2, 50, floorKey];
}

/**
 * Bộ chọn địa điểm phân cấp 3 bước (Progressive Disclosure):
 * Cấp 1: Tòa nhà / Khu vực lớn → Cấp 2: Tầng → Cấp 3: Phòng / Vị trí cụ thể.
 * - Mode 'filter': dừng ở Tòa nhà lọc theo buildingName, dừng ở Tầng lọc theo buildingName + floor, chọn Phòng lọc theo locationId.
 * - Mode 'select': yêu cầu chọn tới LocationID cụ thể; tự động chọn ngay nếu khu vực chỉ có 1 vị trí duy nhất (như Căn tin).
 */
export default function CascadingLocationPicker({
  locations,
  mode,
  value,
  onChange,
  idPrefix = 'loc',
  required = false,
  invalid = false,
  disabled = false,
}: CascadingLocationPickerProps) {
  // Hydrate building & floor automatically if a concrete locationId is already set
  const selectedLocation = useMemo(
    () => (value.locationId ? locations.find((l) => l.locationId === value.locationId) : undefined),
    [locations, value.locationId],
  );

  const effectiveBuilding = value.buildingName ?? selectedLocation?.buildingName ?? '';
  const effectiveFloor =
    value.floor ?? (selectedLocation ? normalizeFloorKey(selectedLocation.floor) : '');
  const effectiveLocationId = value.locationId;

  // Step 1 options: distinct buildings sorted cleanly
  const buildingOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const loc of locations) {
      counts.set(loc.buildingName, (counts.get(loc.buildingName) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort(([a], [b]) => {
      const [ra, na] = buildingSortRank(a);
      const [rb, nb] = buildingSortRank(b);
      if (ra !== rb) return ra - rb;
      return na.localeCompare(nb, 'vi', { numeric: true });
    });
  }, [locations]);

  // All locations in chosen building
  const buildingLocations = useMemo(
    () => (effectiveBuilding ? locations.filter((l) => l.buildingName === effectiveBuilding) : []),
    [locations, effectiveBuilding],
  );

  const isSingleLocationBuilding = buildingLocations.length === 1;

  // Step 2 options: distinct floors inside chosen building (NULL grouped under NULL_FLOOR_VALUE)
  const floorOptions = useMemo(() => {
    if (!effectiveBuilding || isSingleLocationBuilding) return [];
    const counts = new Map<string, number>();
    for (const loc of buildingLocations) {
      const key = normalizeFloorKey(loc.floor);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort(([a], [b]) => {
      const [ga, na, sa] = floorSortRank(a);
      const [gb, nb, sb] = floorSortRank(b);
      if (ga !== gb) return ga - gb;
      if (na !== nb) return na - nb;
      return sa.localeCompare(sb, 'vi', { numeric: true });
    });
  }, [effectiveBuilding, buildingLocations, isSingleLocationBuilding]);

  // Step 3 options: concrete rooms/zones inside chosen building + floor
  const roomOptions = useMemo(() => {
    if (!effectiveBuilding || !effectiveFloor || isSingleLocationBuilding) return [];
    return buildingLocations
      .filter((l) => normalizeFloorKey(l.floor) === effectiveFloor)
      .sort((a, b) => a.roomZone.localeCompare(b.roomZone, 'vi', { numeric: true }));
  }, [effectiveBuilding, effectiveFloor, buildingLocations, isSingleLocationBuilding]);

  const handleBuildingChange = (nextBuilding: string) => {
    if (!nextBuilding) {
      onChange({ buildingName: undefined, floor: undefined, locationId: undefined });
      return;
    }

    const matches = locations.filter((l) => l.buildingName === nextBuilding);
    if (matches.length === 1) {
      const sole = matches[0];
      if (mode === 'select') {
        onChange({
          buildingName: nextBuilding,
          floor: normalizeFloorKey(sole.floor),
          locationId: sole.locationId,
        });
      } else {
        // Filter mode: filter cleanly by buildingName without forcing redundant floor/room steps
        onChange({
          buildingName: nextBuilding,
          floor: undefined,
          locationId: undefined,
        });
      }
      return;
    }

    onChange({
      buildingName: nextBuilding,
      floor: undefined,
      locationId: undefined,
    });
  };

  const handleFloorChange = (nextFloor: string) => {
    if (!nextFloor) {
      onChange({
        buildingName: effectiveBuilding || undefined,
        floor: undefined,
        locationId: undefined,
      });
      return;
    }

    const floorMatches = buildingLocations.filter((l) => normalizeFloorKey(l.floor) === nextFloor);
    if (mode === 'select' && floorMatches.length === 1) {
      onChange({
        buildingName: effectiveBuilding,
        floor: nextFloor,
        locationId: floorMatches[0].locationId,
      });
      return;
    }

    onChange({
      buildingName: effectiveBuilding,
      floor: nextFloor,
      locationId: undefined,
    });
  };

  const handleRoomChange = (rawId: string) => {
    if (!rawId) {
      onChange({
        buildingName: effectiveBuilding || undefined,
        floor: effectiveFloor || undefined,
        locationId: undefined,
      });
      return;
    }
    const id = Number(rawId);
    const picked = locations.find((l) => l.locationId === id);
    onChange({
      buildingName: picked?.buildingName ?? (effectiveBuilding || undefined),
      floor: picked ? normalizeFloorKey(picked.floor) : effectiveFloor || undefined,
      locationId: id,
    });
  };

  const showStep2 = Boolean(effectiveBuilding) && !isSingleLocationBuilding && floorOptions.length > 0;
  const showStep3 = showStep2 && Boolean(effectiveFloor) && roomOptions.length > 0;

  return (
    <div className={styles.wrap}>
      {/* Active Breadcrumb Trail */}
      {effectiveBuilding && (
        <div className={styles.breadcrumbBar} aria-label="Đường dẫn vị trí đang chọn">
          <div className={styles.crumbs}>
            <MapPinIcon size={13} className={styles.crumbIcon} />
            <button
              type="button"
              className={styles.crumbBtn}
              onClick={() => handleBuildingChange(effectiveBuilding)}
              title={`Quay về cấp ${effectiveBuilding}`}
            >
              {effectiveBuilding}
            </button>
            {!isSingleLocationBuilding && effectiveFloor && (
              <>
                <span className={styles.sep} aria-hidden="true">›</span>
                <button
                  type="button"
                  className={styles.crumbBtn}
                  onClick={() => handleFloorChange(effectiveFloor)}
                  title={`Quay về cấp ${formatFloorDisplay(effectiveFloor)}`}
                >
                  {formatFloorDisplay(effectiveFloor)}
                </button>
              </>
            )}
            {selectedLocation && !isSingleLocationBuilding && (
              <>
                <span className={styles.sep} aria-hidden="true">›</span>
                <span className={styles.crumbCurrent}>{selectedLocation.roomZone}</span>
              </>
            )}
          </div>
          <button
            type="button"
            className={styles.clearBtn}
            onClick={() => handleBuildingChange('')}
            aria-label="Xóa lựa chọn địa điểm"
            title="Chọn lại từ đầu"
            disabled={disabled}
          >
            <CloseIcon size={13} />
          </button>
        </div>
      )}

      {/* Step 1: Building / Major Area */}
      <div className={styles.stepField}>
        <label htmlFor={`${idPrefix}-building`} className={styles.stepLabel}>
          <span className={styles.stepIndex}>1</span>
          <BuildingIcon size={13} />
          <span>Tòa nhà / Khu vực</span>
          {required && <span className="form-required">*</span>}
        </label>
        <select
          id={`${idPrefix}-building`}
          className="form-select"
          value={effectiveBuilding}
          disabled={disabled || locations.length === 0}
          aria-invalid={invalid && !effectiveBuilding}
          onChange={(e) => handleBuildingChange(e.target.value)}
        >
          <option value="">
            {mode === 'filter'
              ? `Tất cả khu vực (${buildingOptions.length} tòa • ${locations.length} vị trí)`
              : `-- Chọn Tòa nhà / Khu vực (${buildingOptions.length} khu vực) --`}
          </option>
          {buildingOptions.map(([building, count]) => (
            <option key={building} value={building}>
              {building} ({count} vị trí)
            </option>
          ))}
        </select>
      </div>

      {/* Auto-selected note for single-location zones like Căn tin */}
      {effectiveBuilding && isSingleLocationBuilding && buildingLocations[0] && (
        <div className={styles.autoSelectedNote} role="status">
          <MapPinIcon size={14} />
          <span>
            {mode === 'select' ? 'Đã tự động chọn vị trí: ' : 'Đang lọc theo khu vực: '}
            <strong>
              {buildingLocations[0].buildingName} — {buildingLocations[0].roomZone}
            </strong>
          </span>
        </div>
      )}

      {/* Step 2: Floor (revealed only after selecting a multi-location building) */}
      {showStep2 && (
        <div className={`${styles.stepField} ${styles.stepReveal}`}>
          <label htmlFor={`${idPrefix}-floor`} className={styles.stepLabel}>
            <span className={styles.stepIndex}>2</span>
            <span>Tầng / Phân khu</span>
            {mode === 'filter' && <span className={styles.optionalTag}>Tùy chọn</span>}
            {mode === 'select' && required && <span className="form-required">*</span>}
          </label>
          <select
            id={`${idPrefix}-floor`}
            className="form-select"
            value={effectiveFloor}
            disabled={disabled}
            aria-invalid={invalid && !effectiveFloor}
            onChange={(e) => handleFloorChange(e.target.value)}
          >
            <option value="">
              {mode === 'filter'
                ? `Tất cả tầng trong ${effectiveBuilding} (${buildingLocations.length} vị trí)`
                : `-- Chọn tầng trong ${effectiveBuilding} --`}
            </option>
            {floorOptions.map(([floorKey, count]) => (
              <option key={floorKey} value={floorKey}>
                {formatFloorDisplay(floorKey)} ({count} vị trí)
              </option>
            ))}
          </select>
          {mode === 'filter' && !effectiveFloor && (
            <span className="form-hint">
              Dừng ở đây để xem toàn bộ tin tại <strong>{effectiveBuilding}</strong>, hoặc chọn thêm Tầng để thu hẹp.
            </span>
          )}
        </div>
      )}

      {/* Step 3: Specific Room / Zone (revealed only after selecting a floor) */}
      {showStep3 && (
        <div className={`${styles.stepField} ${styles.stepReveal}`}>
          <label htmlFor={`${idPrefix}-room`} className={styles.stepLabel}>
            <span className={styles.stepIndex}>3</span>
            <span>Phòng học / Vị trí cụ thể</span>
            {mode === 'filter' && <span className={styles.optionalTag}>Tùy chọn</span>}
            {mode === 'select' && required && <span className="form-required">*</span>}
          </label>
          <select
            id={`${idPrefix}-room`}
            className="form-select"
            value={effectiveLocationId ?? ''}
            disabled={disabled}
            required={mode === 'select' && required}
            aria-invalid={invalid && !effectiveLocationId}
            onChange={(e) => handleRoomChange(e.target.value)}
          >
            <option value="">
              {mode === 'filter'
                ? `Tất cả phòng tại ${formatFloorDisplay(effectiveFloor)} (${roomOptions.length} vị trí)`
                : `-- Chọn phòng / vị trí (${roomOptions.length} mục) --`}
            </option>
            {roomOptions.map((loc) => (
              <option key={loc.locationId} value={loc.locationId}>
                {loc.roomZone}
              </option>
            ))}
          </select>
          {mode === 'select' && (
            <span className="form-hint">
              Không nhớ số phòng? Chọn mục <strong>«Sảnh &amp; Hành lang...»</strong> có sẵn trong danh sách.
            </span>
          )}
          {mode === 'filter' && !effectiveLocationId && (
            <span className="form-hint">
              Đang lọc toàn bộ vị trí thuộc <strong>{effectiveBuilding} › {formatFloorDisplay(effectiveFloor)}</strong>.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
