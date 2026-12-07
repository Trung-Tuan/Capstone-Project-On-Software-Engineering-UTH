import { describe, expect, it, beforeEach } from 'vitest';
import { CAMPUSES, DEFAULT_CATEGORIES, DEFAULT_LOCATIONS } from '@constants/index';
import { catalogService, postService } from '@services/clfsService';

describe('UTH Catalog Categories & Locations Alignment', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('provides the exact 8 standard categories in order', () => {
    const names = DEFAULT_CATEGORIES.map((c) => c.categoryName);
    expect(names).toEqual([
      'Điện tử',
      'Giấy tờ',
      'Ví',
      'Chìa khóa',
      'Balo',
      'Thẻ giữ xe',
      'Áo Quần',
      'Khác',
    ]);
    expect(catalogService.getCategories()).toHaveLength(8);
  });

  it('defines the 3 UTH campuses with codes, names, and addresses', () => {
    expect(CAMPUSES).toEqual([
      { code: 'UTH-01', name: 'Giảng đường Võ Oanh', shortName: 'Võ Oanh', address: 'Số 2 Võ Oanh' },
      { code: 'UTH-02', name: 'Giảng đường An Khánh', shortName: 'An Khánh', address: 'Số 10 đường số 12' },
      { code: 'UTH-03', name: 'Giảng đường Tô Ký', shortName: 'Tô Ký', address: 'Số 70 Tô Ký' },
    ]);
  });

  it('includes all UTH-01 Võ Oanh buildings (A..F), 4x9 rooms for B/C/D/E, 6x9 rooms for F, and utilities', () => {
    const cs1 = DEFAULT_LOCATIONS.filter((l) => l.buildingName.startsWith('UTH-01'));
    // A(4) + B,C,D,E(4*36=144) + F(54) + Utils(3) = 205
    expect(cs1).toHaveLength(205);

    const toaA = cs1.filter((l) => l.buildingName.endsWith('Tòa A'));
    expect(toaA.map((l) => l.roomZone)).toEqual([
      'Sảnh chung Tòa A',
      'Khu tiếp sinh viên',
      'Giảng đường 1',
      'Giảng đường 2',
    ]);

    for (const block of ['B', 'C', 'D', 'E']) {
      const rooms = cs1.filter((l) => l.buildingName.endsWith(`Tòa ${block}`));
      expect(rooms).toHaveLength(36);
      expect(rooms[0].floor).toBe('Tầng 1');
      expect(rooms[0].roomZone).toBe(`Phòng ${block}001`);
      expect(rooms[8].roomZone).toBe(`Phòng ${block}009`);
      expect(rooms[35].floor).toBe('Tầng 4');
      expect(rooms[35].roomZone).toBe(`Phòng ${block}309`);
    }

    const toaF = cs1.filter((l) => l.buildingName.endsWith('Tòa F'));
    expect(toaF).toHaveLength(54);
    expect(toaF[0].floor).toBe('Tầng 1');
    expect(toaF[0].roomZone).toBe('Phòng F001');
    expect(toaF[53].floor).toBe('Tầng 6');
    expect(toaF[53].roomZone).toBe('Phòng F509');

    const cs1Utils = cs1.filter((l) => l.buildingName.endsWith('Khu tiện ích'));
    expect(cs1Utils.map((l) => l.roomZone)).toEqual(['Thư viện', 'Nhà ăn', 'Bãi giữ xe']);
  });

  it('includes all UTH-02 An Khánh buildings (G, H, I x 3x9 rooms) and KTX/Thư viện/Nhà ăn', () => {
    const cs2 = DEFAULT_LOCATIONS.filter((l) => l.buildingName.startsWith('UTH-02'));
    // G,H,I(3*27=81) + Utils(3) = 84
    expect(cs2).toHaveLength(84);
    for (const block of ['G', 'H', 'I']) {
      const rooms = cs2.filter((l) => l.buildingName.endsWith(`Tòa ${block}`));
      expect(rooms).toHaveLength(27);
      expect(rooms[0].roomZone).toBe(`Phòng ${block}001`);
      expect(rooms[26].roomZone).toBe(`Phòng ${block}209`);
    }
    const cs2Utils = cs2.filter((l) => l.buildingName.includes('Khu tiện ích'));
    expect(cs2Utils.map((l) => l.roomZone)).toEqual([
      'Khu ký túc xá sinh viên',
      'Thư viện',
      'Nhà ăn',
    ]);
  });

  it('includes all UTH-03 Tô Ký buildings (J, K, L x 3x9 rooms) and Sân thể thao', () => {
    const cs3 = DEFAULT_LOCATIONS.filter((l) => l.buildingName.startsWith('UTH-03'));
    // J,K,L(3*27=81) + Utils(1) = 82
    expect(cs3).toHaveLength(82);
    for (const block of ['J', 'K', 'L']) {
      const rooms = cs3.filter((l) => l.buildingName.endsWith(`Tòa ${block}`));
      expect(rooms).toHaveLength(27);
      expect(rooms[0].roomZone).toBe(`Phòng ${block}001`);
      expect(rooms[26].roomZone).toBe(`Phòng ${block}209`);
    }
    const cs3Utils = cs3.filter((l) => l.buildingName.endsWith('Khu tiện ích'));
    expect(cs3Utils.map((l) => l.roomZone)).toEqual(['Sân thể thao']);
  });

  it('matches exact totals: 360 classrooms, 12 buildings (A-L), 11 functional/utility zones (371 locations)', () => {
    const classrooms = DEFAULT_LOCATIONS.filter((l) => l.roomZone.startsWith('Phòng '));
    const functionalAndUtilities = DEFAULT_LOCATIONS.filter((l) => !l.roomZone.startsWith('Phòng '));
    const buildings = new Set(
      DEFAULT_LOCATIONS.map((l) => l.buildingName).filter((b) => /• Tòa [A-L]$/.test(b)),
    );

    expect(classrooms).toHaveLength(360);
    expect(buildings.size).toBe(12);
    expect(functionalAndUtilities).toHaveLength(11);
    expect(DEFAULT_LOCATIONS).toHaveLength(371);
  });

  it('filters posts by new categories and campus/building/location accurately', async () => {
    const parkingCat = catalogService.getCategories().find((c) => c.categoryName === 'Thẻ giữ xe');
    const clothingCat = catalogService.getCategories().find((c) => c.categoryName === 'Áo Quần');
    expect(parkingCat).toBeDefined();
    expect(clothingCat).toBeDefined();

    const parkingRes = await postService.searchPosts({ categoryId: parkingCat!.categoryId });
    expect(parkingRes.totalElements).toBeGreaterThan(0);

    const clothingRes = await postService.searchPosts({ categoryId: clothingCat!.categoryId });
    expect(clothingRes.totalElements).toBeGreaterThan(0);

    const cs2Res = await postService.searchPosts({ buildingName: 'UTH-02' });
    expect(cs2Res.totalElements).toBeGreaterThan(0);
    expect(cs2Res.items.every((p) => p.location.buildingName.startsWith('UTH-02'))).toBe(true);

    const cs3Res = await postService.searchPosts({ buildingName: 'UTH-03' });
    expect(cs3Res.totalElements).toBeGreaterThan(0);
    expect(cs3Res.items.every((p) => p.location.buildingName.startsWith('UTH-03'))).toBe(true);
  });
});
