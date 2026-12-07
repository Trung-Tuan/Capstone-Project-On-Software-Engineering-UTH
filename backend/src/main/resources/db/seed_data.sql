-- =============================================================================
-- UTH Campus Lost & Found System (CLFS) — Idempotent Seed Data Script
-- Chế độ: BỔ SUNG AN TOÀN (Giữ nguyên 100% dữ liệu hiện có, không trùng lặp)
-- Tương thích: MySQL 8.x & MariaDB 10.x/11.x (UTF8MB4)
-- =============================================================================

SET NAMES utf8mb4;

-- -----------------------------------------------------------------------------
-- 1. BẢNG Category (6 danh mục chuẩn SRS)
-- -----------------------------------------------------------------------------
INSERT INTO `Category` (`CategoryName`, `Icon`)
SELECT * FROM (SELECT 'Điện tử' AS `CategoryName`, 'fa-solid fa-laptop' AS `Icon`) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Category` c WHERE LOWER(c.`CategoryName`) = LOWER('Điện tử')
);
INSERT INTO `Category` (`CategoryName`, `Icon`)
SELECT * FROM (SELECT 'Giấy tờ' AS `CategoryName`, 'fa-solid fa-id-card' AS `Icon`) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Category` c WHERE LOWER(c.`CategoryName`) = LOWER('Giấy tờ')
);
INSERT INTO `Category` (`CategoryName`, `Icon`)
SELECT * FROM (SELECT 'Ví' AS `CategoryName`, 'fa-solid fa-wallet' AS `Icon`) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Category` c WHERE LOWER(c.`CategoryName`) = LOWER('Ví')
);
INSERT INTO `Category` (`CategoryName`, `Icon`)
SELECT * FROM (SELECT 'Chìa khóa' AS `CategoryName`, 'fa-solid fa-key' AS `Icon`) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Category` c WHERE LOWER(c.`CategoryName`) = LOWER('Chìa khóa')
);
INSERT INTO `Category` (`CategoryName`, `Icon`)
SELECT * FROM (SELECT 'Balo' AS `CategoryName`, 'fa-solid fa-bag-shopping' AS `Icon`) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Category` c WHERE LOWER(c.`CategoryName`) = LOWER('Balo')
);
INSERT INTO `Category` (`CategoryName`, `Icon`)
SELECT * FROM (SELECT 'Khác' AS `CategoryName`, 'fa-solid fa-box-open' AS `Icon`) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Category` c WHERE LOWER(c.`CategoryName`) = LOWER('Khác')
);

-- -----------------------------------------------------------------------------
-- 2. BẢNG Location (61 vị trí chuẩn của trường UTH)
-- -----------------------------------------------------------------------------
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa A' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Phòng A101' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa A')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng A101')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa A' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Phòng A102' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa A')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng A102')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa A' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Sảnh & Hành lang Tầng 1 - Tòa A' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa A')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Sảnh & Hành lang Tầng 1 - Tòa A')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa A' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Phòng A201' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa A')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng A201')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa A' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Phòng A202' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa A')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng A202')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa A' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Hành lang & Khu vực chung Tầng 2 - Tòa A' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa A')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Hành lang & Khu vực chung Tầng 2 - Tòa A')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa A' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Phòng A301' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa A')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng A301')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa A' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Phòng A302' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa A')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng A302')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa A' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Hành lang & Khu vực chung Tầng 3 - Tòa A' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa A')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Hành lang & Khu vực chung Tầng 3 - Tòa A')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa B' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Phòng B101' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa B')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng B101')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa B' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Phòng B102' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa B')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng B102')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa B' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Sảnh & Hành lang Tầng 1 - Tòa B' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa B')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Sảnh & Hành lang Tầng 1 - Tòa B')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa B' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Phòng B201' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa B')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng B201')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa B' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Phòng B202' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa B')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng B202')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa B' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Hành lang & Khu vực chung Tầng 2 - Tòa B' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa B')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Hành lang & Khu vực chung Tầng 2 - Tòa B')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa B' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Phòng B301' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa B')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng B301')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa B' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Phòng B302' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa B')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng B302')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa B' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Hành lang & Khu vực chung Tầng 3 - Tòa B' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa B')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Hành lang & Khu vực chung Tầng 3 - Tòa B')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa C' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Phòng C101' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa C')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng C101')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa C' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Phòng C102' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa C')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng C102')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa C' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Sảnh & Hành lang Tầng 1 - Tòa C' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa C')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Sảnh & Hành lang Tầng 1 - Tòa C')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa C' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Phòng C201' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa C')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng C201')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa C' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Phòng C202' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa C')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng C202')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa C' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Hành lang & Khu vực chung Tầng 2 - Tòa C' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa C')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Hành lang & Khu vực chung Tầng 2 - Tòa C')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa C' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Phòng C301' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa C')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng C301')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa C' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Phòng C302' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa C')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng C302')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa C' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Hành lang & Khu vực chung Tầng 3 - Tòa C' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa C')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Hành lang & Khu vực chung Tầng 3 - Tòa C')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa D' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Phòng D101' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa D')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng D101')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa D' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Phòng D102' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa D')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng D102')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa D' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Sảnh & Hành lang Tầng 1 - Tòa D' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa D')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Sảnh & Hành lang Tầng 1 - Tòa D')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa D' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Phòng D201' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa D')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng D201')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa D' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Phòng D202' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa D')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng D202')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa D' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Hành lang & Khu vực chung Tầng 2 - Tòa D' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa D')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Hành lang & Khu vực chung Tầng 2 - Tòa D')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa D' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Phòng D301' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa D')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng D301')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa D' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Phòng D302' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa D')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng D302')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa D' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Hành lang & Khu vực chung Tầng 3 - Tòa D' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa D')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Hành lang & Khu vực chung Tầng 3 - Tòa D')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa E' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Phòng E101' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa E')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng E101')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa E' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Phòng E102' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa E')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng E102')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa E' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Sảnh & Hành lang Tầng 1 - Tòa E' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa E')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Sảnh & Hành lang Tầng 1 - Tòa E')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa E' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Phòng E201' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa E')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng E201')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa E' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Phòng E202' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa E')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng E202')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa E' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Hành lang & Khu vực chung Tầng 2 - Tòa E' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa E')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Hành lang & Khu vực chung Tầng 2 - Tòa E')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa E' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Phòng E301' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa E')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng E301')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa E' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Phòng E302' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa E')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng E302')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa E' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Hành lang & Khu vực chung Tầng 3 - Tòa E' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa E')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Hành lang & Khu vực chung Tầng 3 - Tòa E')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa F' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Phòng F101' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa F')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng F101')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa F' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Phòng F102' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa F')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng F102')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa F' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Sảnh & Hành lang Tầng 1 - Tòa F' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa F')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Sảnh & Hành lang Tầng 1 - Tòa F')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa F' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Phòng F201' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa F')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng F201')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa F' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Phòng F202' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa F')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng F202')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa F' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Hành lang & Khu vực chung Tầng 2 - Tòa F' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa F')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Hành lang & Khu vực chung Tầng 2 - Tòa F')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa F' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Phòng F301' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa F')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng F301')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa F' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Phòng F302' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa F')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng F302')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Tòa F' AS `BuildingName`, 'Tầng 3' AS `Floor`, 'Hành lang & Khu vực chung Tầng 3 - Tòa F' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Tòa F')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 3')
      AND LOWER(l.`RoomZone`) = LOWER('Hành lang & Khu vực chung Tầng 3 - Tòa F')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Thư viện' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Khu tự học & Quầy mượn trả sách' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Thư viện')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Khu tự học & Quầy mượn trả sách')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Thư viện' AS `BuildingName`, 'Tầng 2' AS `Floor`, 'Phòng đọc chuyên ngành & Khu máy tính' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Thư viện')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 2')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng đọc chuyên ngành & Khu máy tính')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Căn tin' AS `BuildingName`, 'Tầng 1' AS `Floor`, 'Khu vực ăn uống Căn tin trường' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Căn tin')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng 1')
      AND LOWER(l.`RoomZone`) = LOWER('Khu vực ăn uống Căn tin trường')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Khu vực chung' AS `BuildingName`, 'Tầng trệt' AS `Floor`, 'Phòng Bảo vệ / Kho lưu giữ đồ thất lạc' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Khu vực chung')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng trệt')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng Bảo vệ / Kho lưu giữ đồ thất lạc')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Khu vực chung' AS `BuildingName`, 'Tầng trệt' AS `Floor`, 'Phòng Công tác Sinh viên (SAC)' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Khu vực chung')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Tầng trệt')
      AND LOWER(l.`RoomZone`) = LOWER('Phòng Công tác Sinh viên (SAC)')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Khu vực chung' AS `BuildingName`, 'Ngoài trời' AS `Floor`, 'Nhà giữ xe Sinh viên' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Khu vực chung')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Ngoài trời')
      AND LOWER(l.`RoomZone`) = LOWER('Nhà giữ xe Sinh viên')
);
INSERT INTO `Location` (`BuildingName`, `Floor`, `RoomZone`)
SELECT * FROM (
    SELECT 'Khu vực chung' AS `BuildingName`, 'Ngoài trời' AS `Floor`, 'Sân trường & Khu thể chất' AS `RoomZone`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `Location` l
    WHERE LOWER(l.`BuildingName`) = LOWER('Khu vực chung')
      AND LOWER(COALESCE(l.`Floor`, '')) = LOWER('Ngoài trời')
      AND LOWER(l.`RoomZone`) = LOWER('Sân trường & Khu thể chất')
);

-- -----------------------------------------------------------------------------
-- 3. BẢNG User (14 tài khoản trường học @ut.edu.vn phủ đủ 5 Role & 2 Status)
-- -----------------------------------------------------------------------------
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT 'admin.clfs@ut.edu.vn' AS `Email`,
           'Quản trị viên Hệ thống UTH' AS `FullName`,
           'ADM0001' AS `StudentID`,
           '0901100001' AS `PhoneNumber`,
           'ADMIN' AS `Role`,
           'ACTIVE' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('admin.clfs@ut.edu.vn') OR u.`StudentID` = 'ADM0001'
);
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT 'baove.cs1@ut.edu.vn' AS `Email`,
           'Nguyễn Văn Hùng (Tổ Bảo vệ CS1)' AS `FullName`,
           'BV00012' AS `StudentID`,
           '02838991373' AS `PhoneNumber`,
           'SECURITY' AS `Role`,
           'ACTIVE' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('baove.cs1@ut.edu.vn') OR u.`StudentID` = 'BV00012'
);
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT 'baove.cs3@ut.edu.vn' AS `Email`,
           'Lê Quốc Dũng (Đội Bảo vệ Khu giảng đường)' AS `FullName`,
           'BV00035' AS `StudentID`,
           '02837221188' AS `PhoneNumber`,
           'SECURITY' AS `Role`,
           'ACTIVE' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('baove.cs3@ut.edu.vn') OR u.`StudentID` = 'BV00035'
);
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT 'ctsv@ut.edu.vn' AS `Email`,
           'Phạm Thị Lan (Phòng CTSV)' AS `FullName`,
           'SAC0005' AS `StudentID`,
           '02838992862' AS `PhoneNumber`,
           'SAC' AS `Role`,
           'ACTIVE' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('ctsv@ut.edu.vn') OR u.`StudentID` = 'SAC0005'
);
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT 'hai.lm@ut.edu.vn' AS `Email`,
           'ThS. Lê Minh Hải' AS `FullName`,
           'CB00215' AS `StudentID`,
           '0987654321' AS `PhoneNumber`,
           'STAFF' AS `Role`,
           'ACTIVE' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('hai.lm@ut.edu.vn') OR u.`StudentID` = 'CB00215'
);
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT 'thao.ntp@ut.edu.vn' AS `Email`,
           'TS. Nguyễn Thị Phương Thảo' AS `FullName`,
           'CB00308' AS `StudentID`,
           '0912345689' AS `PhoneNumber`,
           'STAFF' AS `Role`,
           'ACTIVE' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('thao.ntp@ut.edu.vn') OR u.`StudentID` = 'CB00308'
);
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT '2251120001@ut.edu.vn' AS `Email`,
           'Đào Trung Tuấn' AS `FullName`,
           '2251120001' AS `StudentID`,
           '0901234567' AS `PhoneNumber`,
           'STUDENT' AS `Role`,
           'ACTIVE' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('2251120001@ut.edu.vn') OR u.`StudentID` = '2251120001'
);
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT '2251120042@ut.edu.vn' AS `Email`,
           'Trần Quốc Việt' AS `FullName`,
           '2251120042' AS `StudentID`,
           '0918765432' AS `PhoneNumber`,
           'STUDENT' AS `Role`,
           'ACTIVE' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('2251120042@ut.edu.vn') OR u.`StudentID` = '2251120042'
);
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT '2351120118@ut.edu.vn' AS `Email`,
           'Nguyễn Minh Khôi' AS `FullName`,
           '2351120118' AS `StudentID`,
           '0938112233' AS `PhoneNumber`,
           'STUDENT' AS `Role`,
           'ACTIVE' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('2351120118@ut.edu.vn') OR u.`StudentID` = '2351120118'
);
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT '2351050064@ut.edu.vn' AS `Email`,
           'Võ Ngọc Bảo Trân' AS `FullName`,
           '2351050064' AS `StudentID`,
           '0974556677' AS `PhoneNumber`,
           'STUDENT' AS `Role`,
           'ACTIVE' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('2351050064@ut.edu.vn') OR u.`StudentID` = '2351050064'
);
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT '2151010089@ut.edu.vn' AS `Email`,
           'Hoàng Gia Huy' AS `FullName`,
           '2151010089' AS `StudentID`,
           '0389223344' AS `PhoneNumber`,
           'STUDENT' AS `Role`,
           'ACTIVE' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('2151010089@ut.edu.vn') OR u.`StudentID` = '2151010089'
);
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT '2451120205@ut.edu.vn' AS `Email`,
           'Phan Khánh Linh' AS `FullName`,
           '2451120205' AS `StudentID`,
           '0793445566' AS `PhoneNumber`,
           'STUDENT' AS `Role`,
           'ACTIVE' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('2451120205@ut.edu.vn') OR u.`StudentID` = '2451120205'
);
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT '2251040156@ut.edu.vn' AS `Email`,
           'Đặng Tuấn Kiệt' AS `FullName`,
           '2251040156' AS `StudentID`,
           '0356778899' AS `PhoneNumber`,
           'STUDENT' AS `Role`,
           'ACTIVE' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('2251040156@ut.edu.vn') OR u.`StudentID` = '2251040156'
);
INSERT INTO `User` (`Email`, `FullName`, `StudentID`, `PhoneNumber`, `Role`, `Status`)
SELECT * FROM (
    SELECT '2251129999@ut.edu.vn' AS `Email`,
           'Lê Hoàng Nam' AS `FullName`,
           '2251129999' AS `StudentID`,
           '0909999999' AS `PhoneNumber`,
           'STUDENT' AS `Role`,
           'LOCKED' AS `Status`
) AS tmp
WHERE NOT EXISTS (
    SELECT 1 FROM `User` u
    WHERE LOWER(u.`Email`) = LOWER('2251129999@ut.edu.vn') OR u.`StudentID` = '2251129999'
);

-- -----------------------------------------------------------------------------
-- 4 & 5. BẢNG ItemPost (32 bài đăng T7-T12/2026) & ItemImage (<= 3 ảnh/bài)
-- -----------------------------------------------------------------------------
INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Nhặt được mũ bảo hiểm 3/4 màu trắng kem tại Nhà giữ xe Sinh viên',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-07-10 16:45:00',
       'Chiều thứ Sáu lúc lấy xe ra về mình thấy một chiếc mũ bảo hiểm 3/4 màu trắng kem có kính chắn gió màu trà rơi cạnh hàng xe dãy ngoài cùng. Hiện bài đã quá thời hạn lưu trữ 60 ngày.',
       'EXPIRED',
       '2026-07-10 17:30:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Khác')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Khu vực chung') AND LOWER(l.`RoomZone`) = LOWER('Nhà giữ xe Sinh viên')
WHERE LOWER(u.`Email`) = LOWER('2151010089@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Nhặt được mũ bảo hiểm 3/4 màu trắng kem tại Nhà giữ xe Sinh viên'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/helmet-uth.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Nhặt được mũ bảo hiểm 3/4 màu trắng kem tại Nhà giữ xe Sinh viên'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/helmet-uth.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Để quên bình giữ nhiệt Lock&Lock inox bạc tại Căn tin trường',
       'LOST',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-07-18 12:15:00',
       'Trưa nay sau khi ăn cơm tại dãy bàn gần quầy nước Căn tin trường, mình để quên bình giữ nhiệt Lock&Lock dung tích 500ml vỏ inox bạc, đáy bình có miếng lót cao su đen. Đã tìm lại được nhờ cô phục vụ căn tin giữ giúp.',
       'RESOLVED',
       '2026-07-18 13:05:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Khác')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Căn tin') AND LOWER(l.`RoomZone`) = LOWER('Khu vực ăn uống Căn tin trường')
WHERE LOWER(u.`Email`) = LOWER('2351050064@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Để quên bình giữ nhiệt Lock&Lock inox bạc tại Căn tin trường'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/tumbler-locknlock.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Để quên bình giữ nhiệt Lock&Lock inox bạc tại Căn tin trường'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/tumbler-locknlock.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Thất lạc ô gấp gọn chống UV màu đen tại Sảnh Tầng 1 Tòa A',
       'LOST',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-07-25 14:20:00',
       'Chiều mưa lớn mình có dựng chiếc ô gấp tự động màu đen cán bọc cao su nhám ở kệ để dù ngay cửa Sảnh Tầng 1 Tòa A nhưng lúc ra về không còn thấy.',
       'EXPIRED',
       '2026-07-25 16:00:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Khác')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa A') AND LOWER(l.`RoomZone`) = LOWER('Sảnh & Hành lang Tầng 1 - Tòa A')
WHERE LOWER(u.`Email`) = LOWER('thao.ntp@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Thất lạc ô gấp gọn chống UV màu đen tại Sảnh Tầng 1 Tòa A'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/umbrella-black.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Thất lạc ô gấp gọn chống UV màu đen tại Sảnh Tầng 1 Tòa A'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/umbrella-black.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Nhặt được thẻ sinh viên UTH khóa K21 tại Khu tự học Thư viện Tầng 1',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-08-12 10:15:00',
       'Mình nhặt được một thẻ sinh viên UTH khóa K21 kẹp trong dây đeo cổ màu xanh dương để quên trên bàn dài khu tự học tầng 1 Thư viện. Bạn nào là chủ thẻ vui lòng gửi Claim kèm MSSV và khoa đào tạo để nhận lại nhé.',
       'CLAIMED',
       '2026-08-12 10:45:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Giấy tờ')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Thư viện') AND LOWER(l.`RoomZone`) = LOWER('Khu tự học & Quầy mượn trả sách')
WHERE LOWER(u.`Email`) = LOWER('2251120042@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Nhặt được thẻ sinh viên UTH khóa K21 tại Khu tự học Thư viện Tầng 1'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/student-card-uth.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Nhặt được thẻ sinh viên UTH khóa K21 tại Khu tự học Thư viện Tầng 1'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/student-card-uth.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Tiếp nhận chùm chìa khóa phòng trọ 3 chìa đồng nhặt tại Căn tin trường',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-08-21 12:30:00',
       CONCAT('Phòng Bảo vệ đang lưu giữ một chùm chìa khóa gồm 3 chìa khóa đồng Việt Tiệp và 1 thẻ từ thang máy, kèm móc khóa hình thú nhỏ. Sinh viên đánh rơi liên hệ Phòng Bảo vệ để đối chiếu và nhận lại.', CHAR(10 USING utf8mb4), CHAR(10 USING utf8mb4), '[HANDOVER_BY]: SV Đặng Tuấn Kiệt (2251040156) nhặt được tại bàn ăn Căn tin trường lúc 12:30'),
       'RESOLVED',
       '2026-08-21 13:00:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Chìa khóa')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Căn tin') AND LOWER(l.`RoomZone`) = LOWER('Khu vực ăn uống Căn tin trường')
WHERE LOWER(u.`Email`) = LOWER('baove.cs1@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Tiếp nhận chùm chìa khóa phòng trọ 3 chìa đồng nhặt tại Căn tin trường'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/dorm-keys-bunch.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Tiếp nhận chùm chìa khóa phòng trọ 3 chìa đồng nhặt tại Căn tin trường'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/dorm-keys-bunch.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Rơi hộp kính cận gọng kim loại đen tại Phòng E101 Tòa E',
       'LOST',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-08-28 11:25:00',
       'Sau ca học sáng thứ Sáu môn Kinh tế vận tải tại phòng E101 Tòa E, mình để quên hộp da màu xanh đen bên trong có cặp kính cận gọng kim loại mảnh độ cận khoảng 3.5 độ và khăn lau kính màu xám.',
       'APPROVED',
       '2026-08-28 13:40:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Khác')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa E') AND LOWER(l.`RoomZone`) = LOWER('Phòng E101')
WHERE LOWER(u.`Email`) = LOWER('2251040156@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Rơi hộp kính cận gọng kim loại đen tại Phòng E101 Tòa E'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/eyeglasses-box.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Rơi hộp kính cận gọng kim loại đen tại Phòng E101 Tòa E'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/eyeglasses-box.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Lưu kho ví da nam màu nâu sẫm nhặt được tại Căn tin trường',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-09-09 11:50:00',
       CONCAT('Phòng Công tác Sinh viên tiếp nhận một chiếc ví da nam gập đôi màu nâu sẫm bên trong có một số giấy tờ tùy thân và tiền mặt lẻ. Chủ sở hữu vui lòng gửi yêu cầu Claim nêu rõ họ tên trên giấy tờ và mệnh giá các tờ tiền bên trong để xác minh.', CHAR(10 USING utf8mb4), CHAR(10 USING utf8mb4), '[HANDOVER_BY]: Nhân viên quản lý Căn tin trường bàn giao về Phòng CTSV (SAC)'),
       'CLAIMED',
       '2026-09-09 14:10:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Ví')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Căn tin') AND LOWER(l.`RoomZone`) = LOWER('Khu vực ăn uống Căn tin trường')
WHERE LOWER(u.`Email`) = LOWER('ctsv@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Lưu kho ví da nam màu nâu sẫm nhặt được tại Căn tin trường'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/leather-wallet-brown.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Lưu kho ví da nam màu nâu sẫm nhặt được tại Căn tin trường'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/leather-wallet-brown.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Báo mất máy tính cầm tay Casio fx-580VN X tại Phòng B202 Tòa B',
       'LOST',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-09-15 09:40:00',
       'Mình để quên chiếc máy tính bỏ túi Casio fx-580VN X màu đen trong ngăn bàn dãy giữa phòng B202 sau giờ kiểm tra Giải tích. Mặt sau nắp trượt có dán tem bảo hành Bitex và ghi tên viết tắt bằng bút xóa.',
       'RESOLVED',
       '2026-09-15 10:30:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Điện tử')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa B') AND LOWER(l.`RoomZone`) = LOWER('Phòng B202')
WHERE LOWER(u.`Email`) = LOWER('2451120205@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Báo mất máy tính cầm tay Casio fx-580VN X tại Phòng B202 Tòa B'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/casio-fx580vnx.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Báo mất máy tính cầm tay Casio fx-580VN X tại Phòng B202 Tòa B'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/casio-fx580vnx.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Thất lạc USB Kingston DataTraveler 64GB tại Phòng D301 Tòa D',
       'LOST',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-09-22 15:50:00',
       'Tôi cắm quên một chiếc USB Kingston DataTraveler 64GB vỏ kim loại bạc phối nắp đỏ ở máy trạm giảng viên phòng D301 chiều thứ Ba. Bên trong chứa tài liệu bài giảng và đề cương thực hành, rất mong sinh viên hoặc cán bộ trực phòng nhặt được hỗ trợ hoàn trả.',
       'APPROVED',
       '2026-09-22 17:15:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Điện tử')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa D') AND LOWER(l.`RoomZone`) = LOWER('Phòng D301')
WHERE LOWER(u.`Email`) = LOWER('hai.lm@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Thất lạc USB Kingston DataTraveler 64GB tại Phòng D301 Tòa D'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/usb-kingston-64gb.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Thất lạc USB Kingston DataTraveler 64GB tại Phòng D301 Tòa D'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/usb-kingston-64gb.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Nhặt được áo khoác gió đồng phục UTH size L tại Sân trường & Khu thể chất',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-09-27 17:45:00',
       'Tối qua sau buổi tập thể thao ở Sân trường & Khu thể chất, nhóm mình thấy một chiếc áo khoác gió đồng phục UTH màu xanh navy phối trắng size L vắt trên ghế đá cạnh sân. Trong túi áo bên phải có một vật nhỏ đặc trưng, bạn nào mất gửi Claim mô tả để nhận lại nhé.',
       'APPROVED',
       '2026-09-27 19:00:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Khác')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Khu vực chung') AND LOWER(l.`RoomZone`) = LOWER('Sân trường & Khu thể chất')
WHERE LOWER(u.`Email`) = LOWER('2351120118@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Nhặt được áo khoác gió đồng phục UTH size L tại Sân trường & Khu thể chất'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/uth-jacket.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Nhặt được áo khoác gió đồng phục UTH size L tại Sân trường & Khu thể chất'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/uth-jacket.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Nhặt được chìa khóa Smartkey Honda rơi ở lối đi Nhà giữ xe Sinh viên',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-10-08 11:35:00',
       'Lúc dắt xe ở Nhà giữ xe Sinh viên mình nhặt được một remote Smartkey xe máy Honda màu đen gắn chung với một móc khóa kim loại. Mình xin ẩn chi tiết móc khóa và mã vạch phụ để xác minh đúng chủ xe khi gửi Claim.',
       'CLAIMED',
       '2026-10-08 12:05:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Chìa khóa')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Khu vực chung') AND LOWER(l.`RoomZone`) = LOWER('Nhà giữ xe Sinh viên')
WHERE LOWER(u.`Email`) = LOWER('2251120001@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Nhặt được chìa khóa Smartkey Honda rơi ở lối đi Nhà giữ xe Sinh viên'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/honda-smartkey.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Nhặt được chìa khóa Smartkey Honda rơi ở lối đi Nhà giữ xe Sinh viên'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/honda-smartkey.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Nhặt được túi Tote vải Canvas màu kem tại Phòng A301 Tòa A',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-10-16 16:30:00',
       'Sau buổi sinh hoạt chuyên đề tại phòng A301 tầng 3 Tòa A, mình thấy một chiếc túi Tote vải Canvas màu kem để quên ở dãy bàn cuối. Bên trong có sổ tay và hộp bút, đã liên hệ và trao trả thành công cho bạn chủ nhân.',
       'RESOLVED',
       '2026-10-16 17:20:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Balo')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa A') AND LOWER(l.`RoomZone`) = LOWER('Phòng A301')
WHERE LOWER(u.`Email`) = LOWER('2351050064@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Nhặt được túi Tote vải Canvas màu kem tại Phòng A301 Tòa A'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/tote-canvas-uth.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Nhặt được túi Tote vải Canvas màu kem tại Phòng A301 Tòa A'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/tote-canvas-uth.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Tìm bút cảm ứng Apple Pencil 2 để quên tại Phòng đọc chuyên ngành Thư viện Tầng 2',
       'LOST',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-10-23 15:10:00',
       'Chiều thứ Sáu mình ngồi ôn bài ở bàn gần cửa sổ Phòng đọc chuyên ngành & Khu máy tính (Tầng 2 Thư viện) và làm rơi cây bút Apple Pencil thế hệ 2 màu trắng nhám. Phần thân bút có khắc laser chữ KL nhỏ và gắn ngòi silicon màu xám.',
       'APPROVED',
       '2026-10-23 16:45:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Điện tử')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Thư viện') AND LOWER(l.`RoomZone`) = LOWER('Phòng đọc chuyên ngành & Khu máy tính')
WHERE LOWER(u.`Email`) = LOWER('2451120205@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Tìm bút cảm ứng Apple Pencil 2 để quên tại Phòng đọc chuyên ngành Thư viện Tầng 2'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/apple-pencil-2.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Tìm bút cảm ứng Apple Pencil 2 để quên tại Phòng đọc chuyên ngành Thư viện Tầng 2'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/apple-pencil-2.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Lưu kho giấy đăng ký xe máy & GPLX hạng A1 nhặt tại Nhà giữ xe Sinh viên',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-10-29 08:20:00',
       CONCAT('Phòng Bảo vệ đang lưu giữ một bao nhựa trong gồm Giấy chứng nhận đăng ký xe mô tô và Giấy phép lái xe hạng A1 rơi ngay khu vực quẹt thẻ Nhà giữ xe Sinh viên. Để bảo mật thông tin cá nhân, sinh viên mất giấy tờ vui lòng gửi Claim kèm họ tên đầy đủ, năm sinh và biển số xe.', CHAR(10 USING utf8mb4), CHAR(10 USING utf8mb4), '[HANDOVER_BY]: Nhân viên soát vé Nhà giữ xe Sinh viên nhặt được ca sáng 08:15'),
       'APPROVED',
       '2026-10-29 09:00:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Giấy tờ')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Khu vực chung') AND LOWER(l.`RoomZone`) = LOWER('Nhà giữ xe Sinh viên')
WHERE LOWER(u.`Email`) = LOWER('baove.cs3@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Lưu kho giấy đăng ký xe máy & GPLX hạng A1 nhặt tại Nhà giữ xe Sinh viên'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/vehicle-registration.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Lưu kho giấy đăng ký xe máy & GPLX hạng A1 nhặt tại Nhà giữ xe Sinh viên'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/vehicle-registration.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Nhặt được củ sạc MacBook 67W kèm cáp Type-C tại Phòng B302 Tòa B',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-11-05 16:20:00',
       'Cuối ca học thực hành chiều nay ở phòng B302 Tòa B, mình thấy một bộ củ sạc nhanh Apple 67W và dây cáp bọc dù màu trắng vẫn cắm ở ổ điện góc phòng dãy số 4. Bạn nào quên gửi Claim nêu đặc điểm dây quấn bảo vệ trên củ sạc nhé.',
       'CLAIMED',
       '2026-11-05 17:00:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Điện tử')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa B') AND LOWER(l.`RoomZone`) = LOWER('Phòng B302')
WHERE LOWER(u.`Email`) = LOWER('2351120118@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Nhặt được củ sạc MacBook 67W kèm cáp Type-C tại Phòng B302 Tòa B'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/macbook-charger.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Nhặt được củ sạc MacBook 67W kèm cáp Type-C tại Phòng B302 Tòa B'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/macbook-charger.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Tiếp nhận Căn cước công dân gắn chip nhặt tại Sảnh Tầng 1 Tòa A',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-11-12 09:15:00',
       CONCAT('Tổ Bảo vệ tiếp nhận 01 thẻ Căn cước công dân gắn chip đựng trong bao nhựa dẻo rơi trước khu vực thang máy Sảnh & Hành lang Tầng 1 - Tòa A. Chủ thẻ gửi yêu cầu Claim cung cấp đúng họ tên, ngày sinh và quê quán trên thẻ để nhận lại tại Phòng Bảo vệ.', CHAR(10 USING utf8mb4), CHAR(10 USING utf8mb4), '[HANDOVER_BY]: Cô nhân viên vệ sinh Tầng 1 Tòa A bàn giao lúc 09:10'),
       'CLAIMED',
       '2026-11-12 09:40:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Giấy tờ')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa A') AND LOWER(l.`RoomZone`) = LOWER('Sảnh & Hành lang Tầng 1 - Tòa A')
WHERE LOWER(u.`Email`) = LOWER('baove.cs1@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Tiếp nhận Căn cước công dân gắn chip nhặt tại Sảnh Tầng 1 Tòa A'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/cccd-chip-card.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Tiếp nhận Căn cước công dân gắn chip nhặt tại Sảnh Tầng 1 Tòa A'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/cccd-chip-card.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Đánh rơi ví da nam màu nâu sẫm có CCCD và thẻ ngân hàng tại Căn tin trường',
       'LOST',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-11-18 12:25:00',
       'Khoảng 12h15 trưa nay mình xếp hàng mua cơm tại Khu vực ăn uống Căn tin trường thì bị rơi ví da bò màu nâu sẫm. Bên trong ví có CCCD, thẻ sinh viên mang tên Hoàng Gia Huy (2151010089) và 2 thẻ ATM Vietcombank, BIDV. Mình xin hậu tạ và cảm ơn bạn nhặt được rất nhiều!',
       'APPROVED',
       '2026-11-18 13:10:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Ví')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Căn tin') AND LOWER(l.`RoomZone`) = LOWER('Khu vực ăn uống Căn tin trường')
WHERE LOWER(u.`Email`) = LOWER('2151010089@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Đánh rơi ví da nam màu nâu sẫm có CCCD và thẻ ngân hàng tại Căn tin trường'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/leather-wallet-brown.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Đánh rơi ví da nam màu nâu sẫm có CCCD và thẻ ngân hàng tại Căn tin trường'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/leather-wallet-brown.svg'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/student-card-uth.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Đánh rơi ví da nam màu nâu sẫm có CCCD và thẻ ngân hàng tại Căn tin trường'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/student-card-uth.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Nhặt được chuột không dây Logitech M331 đen tại Phòng C301 Tòa C',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-11-21 11:30:00',
       'Sau tiết dạy Mạng máy tính sáng thứ Bảy tại phòng C301 Tòa C, tôi kiểm tra phòng thì thấy một con chuột không dây Logitech Silent M331 màu đen nhám để quên trên bàn dãy 2 (không thấy đầu thu USB receiver đi kèm). Sinh viên nào để quên gửi Claim mô tả tem dán dưới đáy chuột để nhận lại.',
       'APPROVED',
       '2026-11-21 12:00:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Điện tử')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa C') AND LOWER(l.`RoomZone`) = LOWER('Phòng C301')
WHERE LOWER(u.`Email`) = LOWER('hai.lm@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Nhặt được chuột không dây Logitech M331 đen tại Phòng C301 Tòa C'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/logitech-mouse.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Nhặt được chuột không dây Logitech M331 đen tại Phòng C301 Tòa C'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/logitech-mouse.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Thất lạc vòng đeo tay thông minh Xiaomi Smart Band 8 tại Sân trường & Khu thể chất',
       'LOST',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-11-24 18:10:00',
       'Chiều thứ Hai lúc chơi thể thao tại Sân trường & Khu thể chất, mình tháo chiếc đồng hồ Xiaomi Smart Band 8 dây cao su đen để trên bệ ghế đá cạnh sân nhưng lúc thu dọn balo quên lấy lại. Mặt đồng hồ cài hình nền phi hành gia.',
       'APPROVED',
       '2026-11-24 19:25:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Điện tử')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Khu vực chung') AND LOWER(l.`RoomZone`) = LOWER('Sân trường & Khu thể chất')
WHERE LOWER(u.`Email`) = LOWER('2251040156@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Thất lạc vòng đeo tay thông minh Xiaomi Smart Band 8 tại Sân trường & Khu thể chất'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/smartwatch-band.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Thất lạc vòng đeo tay thông minh Xiaomi Smart Band 8 tại Sân trường & Khu thể chất'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/smartwatch-band.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Nhặt được bình giữ nhiệt Lock&Lock màu hồng phấn dán sticker tại Phòng A201',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-11-27 15:05:00',
       'Đầu ca học chiều ở phòng A201 mình thấy một bình giữ nhiệt Lock&Lock màu hồng phấn dung tích 500ml để quên trong hộc bàn cuối lớp. Thân bình có dán 3 hình sticker rất dễ thương (xin giữ kín nội dung sticker để chủ bình xác minh khi gửi Claim).',
       'APPROVED',
       '2026-11-27 15:40:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Khác')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa A') AND LOWER(l.`RoomZone`) = LOWER('Phòng A201')
WHERE LOWER(u.`Email`) = LOWER('2351050064@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Nhặt được bình giữ nhiệt Lock&Lock màu hồng phấn dán sticker tại Phòng A201'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/tumbler-locknlock.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Nhặt được bình giữ nhiệt Lock&Lock màu hồng phấn dán sticker tại Phòng A201'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/tumbler-locknlock.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Để quên balo laptop chống sốc 15.6 inch màu đen xám tại Khu tự học Thư viện',
       'LOST',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-11-29 16:40:00',
       'Chiều Chủ nhật mình ngồi làm đồ án tại Khu tự học & Quầy mượn trả sách Thư viện, lúc nghe điện thoại ngoài hành lang quay vào thu dọn thì để quên một chiếc balo vải chống thấm màu đen xám bên trong có tập tài liệu môn Công nghệ phần mềm, chuột máy tính và áo mưa.',
       'APPROVED',
       '2026-11-29 17:30:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Balo')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Thư viện') AND LOWER(l.`RoomZone`) = LOWER('Khu tự học & Quầy mượn trả sách')
WHERE LOWER(u.`Email`) = LOWER('2251120001@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Để quên balo laptop chống sốc 15.6 inch màu đen xám tại Khu tự học Thư viện'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/backpack-laptop-black.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Để quên balo laptop chống sốc 15.6 inch màu đen xám tại Khu tự học Thư viện'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/backpack-laptop-black.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Xả kho tai nghe không dây và phụ kiện điện thoại giá sinh viên UTH',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-11-25 10:00:00',
       CONCAT('Bên mình đang sale 50 phần trăm các dòng tai nghe Bluetooth, cáp sạc nhanh bảo hành 12 tháng giao tận sân trường.', CHAR(10 USING utf8mb4), CHAR(10 USING utf8mb4), '[REJECT_REASON]: Bài đăng quảng cáo mua bán thương mại không liên quan đến tài sản thất lạc, vi phạm quy định sử dụng hệ thống UTH CLFS.'),
       'REJECTED',
       '2026-11-25 10:15:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Điện tử')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Khu vực chung') AND LOWER(l.`RoomZone`) = LOWER('Sân trường & Khu thể chất')
WHERE LOWER(u.`Email`) = LOWER('2251129999@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Xả kho tai nghe không dây và phụ kiện điện thoại giá sinh viên UTH'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/airpods-pro-2.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Xả kho tai nghe không dây và phụ kiện điện thoại giá sinh viên UTH'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/airpods-pro-2.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Lưu kho chìa khóa Smartkey Honda kèm thẻ từ xanh tại Nhà giữ xe Sinh viên',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-12-01 17:10:00',
       CONCAT('Phòng Bảo vệ đang bảo quản một bộ chìa khóa thông minh Smartkey Honda (2 nút bấm) gắn chung với thẻ từ gửi xe chung cư màu xanh dương nhặt được tại lối ra Nhà giữ xe Sinh viên. Sinh viên mất khóa gửi Claim mô tả dãy mã số in trên thẻ từ hoặc mang giấy tờ xe đến đối chiếu.', CHAR(10 USING utf8mb4), CHAR(10 USING utf8mb4), '[HANDOVER_BY]: Nhân viên trực Nhà giữ xe Sinh viên thu gom cuối ca chiều 01/12'),
       'APPROVED',
       '2026-12-01 17:45:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Chìa khóa')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Khu vực chung') AND LOWER(l.`RoomZone`) = LOWER('Nhà giữ xe Sinh viên')
WHERE LOWER(u.`Email`) = LOWER('baove.cs1@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Lưu kho chìa khóa Smartkey Honda kèm thẻ từ xanh tại Nhà giữ xe Sinh viên'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/honda-smartkey.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Lưu kho chìa khóa Smartkey Honda kèm thẻ từ xanh tại Nhà giữ xe Sinh viên'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/honda-smartkey.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Nhặt được hộp tai nghe AirPods Pro 2 vỏ silicon xanh ngọc tại Phòng A201',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-12-02 09:35:00',
       'Mình nhặt được hộp sạc kèm đủ 2 tai nghe AirPods Pro 2 bọc vỏ silicon màu xanh ngọc rơi dưới chân ghế dãy thứ 2 phòng A201 sau tiết 3 sáng nay. Trên móc sắt của vỏ case có treo một charm nhỏ và tên thiết bị khi mở nắp có đặt biệt danh riêng, bạn nào là chủ gửi Claim mô tả chính xác 2 chi tiết này nhé!',
       'APPROVED',
       '2026-12-02 10:05:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Điện tử')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa A') AND LOWER(l.`RoomZone`) = LOWER('Phòng A201')
WHERE LOWER(u.`Email`) = LOWER('2251120042@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Nhặt được hộp tai nghe AirPods Pro 2 vỏ silicon xanh ngọc tại Phòng A201'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/airpods-pro-2.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Nhặt được hộp tai nghe AirPods Pro 2 vỏ silicon xanh ngọc tại Phòng A201'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/airpods-pro-2.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Tìm thẻ sinh viên UTH và thẻ BHYT rơi đoạn từ Căn tin ra Nhà giữ xe Sinh viên',
       'LOST',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-12-03 12:40:00',
       'Trưa ngày 03/12 lúc rút điện thoại trong túi quần trên đường đi bộ từ Căn tin ra Nhà giữ xe Sinh viên, mình làm rơi bao thẻ nhựa trong suốt đựng Thẻ sinh viên UTH (Nguyễn Minh Khôi - Khoa CNTT) cùng thẻ Bảo hiểm y tế ép plastic. Bạn nào nhặt được cho mình xin nhận lại để kịp dự thi cuối kỳ!',
       'APPROVED',
       '2026-12-03 13:20:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Giấy tờ')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Khu vực chung') AND LOWER(l.`RoomZone`) = LOWER('Nhà giữ xe Sinh viên')
WHERE LOWER(u.`Email`) = LOWER('2351120118@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Tìm thẻ sinh viên UTH và thẻ BHYT rơi đoạn từ Căn tin ra Nhà giữ xe Sinh viên'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/student-card-uth.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Tìm thẻ sinh viên UTH và thẻ BHYT rơi đoạn từ Căn tin ra Nhà giữ xe Sinh viên'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/student-card-uth.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Lưu kho máy tính Casio fx-580VN X để quên tại Phòng B302 Tòa B',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-12-04 16:15:00',
       CONCAT('Phòng Công tác Sinh viên (SAC) hiện đang giữ 01 máy tính khoa học Casio fx-580VN X màu đen hồng do cán bộ trực giảng đường Tòa B bàn giao. Mặt trong nắp trượt của máy có dán giấy ghi chú công thức và tên lớp học phần. Sinh viên đánh mất vui lòng gửi Claim nêu rõ nội dung mảnh giấy dán để nhận lại.', CHAR(10 USING utf8mb4), CHAR(10 USING utf8mb4), '[HANDOVER_BY]: Cán bộ quản lý giảng đường Tòa B bàn giao chiều 04/12'),
       'APPROVED',
       '2026-12-04 16:50:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Điện tử')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa B') AND LOWER(l.`RoomZone`) = LOWER('Phòng B302')
WHERE LOWER(u.`Email`) = LOWER('ctsv@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Lưu kho máy tính Casio fx-580VN X để quên tại Phòng B302 Tòa B'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/casio-fx580vnx.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Lưu kho máy tính Casio fx-580VN X để quên tại Phòng B302 Tòa B'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/casio-fx580vnx.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Nhặt được ví mini nữ màu hồng pastel tại Khu vực ăn uống Căn tin trường',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-12-05 10:20:00',
       'Sáng thứ Bảy nhóm mình ngồi uống nước ở dãy bàn ngoài rìa Khu vực ăn uống Căn tin trường thì thấy một chiếc ví mini nữ kéo khóa màu hồng pastel để quên trên ghế. Bên trong có thẻ tích điểm, vé xe buýt tháng và một tấm ảnh thẻ 3x4, mình giữ kín thông tin để bạn nữ nào mất gửi Claim xác nhận nhé.',
       'APPROVED',
       '2026-12-05 10:55:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Ví')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Căn tin') AND LOWER(l.`RoomZone`) = LOWER('Khu vực ăn uống Căn tin trường')
WHERE LOWER(u.`Email`) = LOWER('2251120001@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Nhặt được ví mini nữ màu hồng pastel tại Khu vực ăn uống Căn tin trường'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/mini-wallet-pink.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Nhặt được ví mini nữ màu hồng pastel tại Khu vực ăn uống Căn tin trường'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/mini-wallet-pink.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Đánh rơi chìa khóa xe Wave kèm móc dây dù UTH tại Phòng F201 Tòa F',
       'LOST',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-12-06 11:45:00',
       'Trưa Chủ nhật mình học bù tại phòng F201 Tòa F làm rơi chìa khóa cơ xe Honda Wave Alpha gắn dây đeo vải dù màu xanh in chữ UTH cùng 1 chìa khóa tủ cá nhân nhỏ ở dãy bàn giữa lớp.',
       'PENDING',
       '2026-12-06 13:15:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Chìa khóa')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa F') AND LOWER(l.`RoomZone`) = LOWER('Phòng F201')
WHERE LOWER(u.`Email`) = LOWER('2251040156@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Đánh rơi chìa khóa xe Wave kèm móc dây dù UTH tại Phòng F201 Tòa F'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/dorm-keys-bunch.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Đánh rơi chìa khóa xe Wave kèm móc dây dù UTH tại Phòng F201 Tòa F'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/dorm-keys-bunch.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Nhặt được bộ sạc laptop Dell 65W chân kim để quên tại Phòng A201',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-12-06 16:55:00',
       'Sau buổi hướng dẫn tiểu luận chiều qua tại phòng A201, tôi thấy một bộ sạc laptop Dell 65W đầu tròn chân kim quấn dây khóa nhám màu đen còn cắm ở ổ điện bục giảng. Sinh viên nào để quên vui lòng gửi yêu cầu nhận lại.',
       'PENDING',
       '2026-12-06 18:10:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Điện tử')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa A') AND LOWER(l.`RoomZone`) = LOWER('Phòng A201')
WHERE LOWER(u.`Email`) = LOWER('thao.ntp@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Nhặt được bộ sạc laptop Dell 65W chân kim để quên tại Phòng A201'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/macbook-charger.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Nhặt được bộ sạc laptop Dell 65W chân kim để quên tại Phòng A201'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/macbook-charger.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Quên bìa hồ sơ thực tập màu xanh dương tại Khu tự học Thư viện Tầng 1',
       'LOST',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-12-07 08:45:00',
       'Sáng nay khoảng 8h45 mình in tài liệu xong ngồi xếp hồ sơ ở bàn số 12 Khu tự học & Quầy mượn trả sách Thư viện rồi vội lên lớp nên để quên một bìa nút nhựa màu xanh dương đựng giấy giới thiệu thực tập và bảng điểm có dấu mộc đỏ.',
       'PENDING',
       '2026-12-07 09:20:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Giấy tờ')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Thư viện') AND LOWER(l.`RoomZone`) = LOWER('Khu tự học & Quầy mượn trả sách')
WHERE LOWER(u.`Email`) = LOWER('2451120205@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Quên bìa hồ sơ thực tập màu xanh dương tại Khu tự học Thư viện Tầng 1'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/tote-canvas-uth.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Quên bìa hồ sơ thực tập màu xanh dương tại Khu tự học Thư viện Tầng 1'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/tote-canvas-uth.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Nhặt được mũ bảo hiểm 3/4 màu kem kính trà treo nhầm xe ở Nhà giữ xe Sinh viên',
       'FOUND',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-12-07 10:15:00',
       'Hết tiết 3 sáng nay mình ra lấy xe ở khu B4 Nhà giữ xe Sinh viên thì thấy ai đó treo nhầm một chiếc mũ bảo hiểm 3/4 màu kem có kính chắn gió màu trà lên gương xe của mình. Phía sau mũ có tem cửa hàng bảo hộ, bạn nào treo nhầm liên hệ mình nhé.',
       'PENDING',
       '2026-12-07 10:40:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Khác')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Khu vực chung') AND LOWER(l.`RoomZone`) = LOWER('Nhà giữ xe Sinh viên')
WHERE LOWER(u.`Email`) = LOWER('2351050064@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Nhặt được mũ bảo hiểm 3/4 màu kem kính trà treo nhầm xe ở Nhà giữ xe Sinh viên'
  )
LIMIT 1;
INSERT INTO `ItemImage` (`PostID`, `ImageUrl`)
SELECT p.`PostID`, '/seed-images/helmet-uth.svg'
FROM `ItemPost` p
WHERE p.`Title` = 'Nhặt được mũ bảo hiểm 3/4 màu kem kính trà treo nhầm xe ở Nhà giữ xe Sinh viên'
  AND NOT EXISTS (
      SELECT 1 FROM `ItemImage` img
      WHERE img.`PostID` = p.`PostID` AND img.`ImageUrl` = '/seed-images/helmet-uth.svg'
  )
LIMIT 1;

INSERT INTO `ItemPost` (`UserID`, `Title`, `ItemType`, `CategoryID`, `LocationID`, `IncidentDate`, `Description`, `Status`, `CreatedAt`)
SELECT u.`UserID`,
       'Cần tìm bạn ghép nhóm làm bài tập lớn học phần Lập trình Web ca thứ Tư',
       'LOST',
       c.`CategoryID`,
       l.`LocationID`,
       '2026-12-03 08:00:00',
       CONCAT('Nhóm mình hiện đang có 2 thành viên cần tìm thêm 2 bạn biết ReactJS và Spring Boot vào nhóm làm đồ án cuối kỳ.', CHAR(10 USING utf8mb4), CHAR(10 USING utf8mb4), '[REJECT_REASON]: Nội dung tìm nhóm học tập không thuộc phạm vi thông báo tài sản thất lạc của hệ thống.'),
       'REJECTED',
       '2026-12-03 08:30:00'
FROM `User` u
JOIN `Category` c ON LOWER(c.`CategoryName`) = LOWER('Khác')
JOIN `Location` l ON LOWER(l.`BuildingName`) = LOWER('Tòa B') AND LOWER(l.`RoomZone`) = LOWER('Phòng B301')
WHERE LOWER(u.`Email`) = LOWER('2251129999@ut.edu.vn')
  AND NOT EXISTS (
      SELECT 1 FROM `ItemPost` p WHERE p.`Title` = 'Cần tìm bạn ghép nhóm làm bài tập lớn học phần Lập trình Web ca thứ Tư'
  )
LIMIT 1;

-- -----------------------------------------------------------------------------
-- 6. BẢNG ClaimRequest (12 yêu cầu xác minh phủ đủ 5 kịch bản nghiệp vụ)
-- -----------------------------------------------------------------------------
INSERT INTO `ClaimRequest` (`PostID`, `ClaimantUserID`, `ProofDescription`, `ProofAttachmentUrl`, `Status`, `ProcessedAt`)
SELECT p.`PostID`,
       u.`UserID`,
       'Thẻ sinh viên mang tên Hoàng Gia Huy, MSSV 2151010089, Khoa Công nghệ Thông tin, mặt sau bao đựng thẻ có kẹp thêm một vé gửi xe tháng ở ký túc xá.',
       '/seed-images/proof-student-portal.svg',
       'ACCEPTED',
       '2026-08-12 15:20:00'
FROM `ItemPost` p
JOIN `User` u ON LOWER(u.`Email`) = LOWER('2151010089@ut.edu.vn')
WHERE p.`Title` = 'Nhặt được thẻ sinh viên UTH khóa K21 tại Khu tự học Thư viện Tầng 1'
  AND NOT EXISTS (
      SELECT 1 FROM `ClaimRequest` cr
      WHERE cr.`PostID` = p.`PostID` AND cr.`ClaimantUserID` = u.`UserID`
  )
LIMIT 1;
INSERT INTO `ClaimRequest` (`PostID`, `ClaimantUserID`, `ProofDescription`, `ProofAttachmentUrl`, `Status`, `ProcessedAt`)
SELECT p.`PostID`,
       u.`UserID`,
       'Em tên Đặng Tuấn Kiệt (MSSV 2251040156). Trong ngăn chính của ví có thẻ sinh viên UTH mang tên em, 1 tờ 100.000đ, 2 tờ 20.000đ và ngăn kéo khóa phụ có giữ chiếc sim Viettel dự phòng.',
       '/seed-images/proof-student-portal.svg',
       'ACCEPTED',
       '2026-09-10 09:30:00'
FROM `ItemPost` p
JOIN `User` u ON LOWER(u.`Email`) = LOWER('2251040156@ut.edu.vn')
WHERE p.`Title` = 'Lưu kho ví da nam màu nâu sẫm nhặt được tại Căn tin trường'
  AND NOT EXISTS (
      SELECT 1 FROM `ClaimRequest` cr
      WHERE cr.`PostID` = p.`PostID` AND cr.`ClaimantUserID` = u.`UserID`
  )
LIMIT 1;
INSERT INTO `ClaimRequest` (`PostID`, `ClaimantUserID`, `ProofDescription`, `ProofAttachmentUrl`, `Status`, `ProcessedAt`)
SELECT p.`PostID`,
       u.`UserID`,
       'Chìa khóa xe Honda AirBlade của mình gắn móc khóa kim loại hình logo câu lạc bộ Guitar UTH, mặt sau remote có dán mảnh băng keo trong bảo vệ mã ID khẩn cấp gồm 4 số cuối 7842.',
       '/seed-images/proof-receipt-box.svg',
       'ACCEPTED',
       '2026-10-08 16:40:00'
FROM `ItemPost` p
JOIN `User` u ON LOWER(u.`Email`) = LOWER('2351120118@ut.edu.vn')
WHERE p.`Title` = 'Nhặt được chìa khóa Smartkey Honda rơi ở lối đi Nhà giữ xe Sinh viên'
  AND NOT EXISTS (
      SELECT 1 FROM `ClaimRequest` cr
      WHERE cr.`PostID` = p.`PostID` AND cr.`ClaimantUserID` = u.`UserID`
  )
LIMIT 1;
INSERT INTO `ClaimRequest` (`PostID`, `ClaimantUserID`, `ProofDescription`, `ProofAttachmentUrl`, `Status`, `ProcessedAt`)
SELECT p.`PostID`,
       u.`UserID`,
       'Mình cũng bị rơi chìa khóa Smartkey xe Honda Vision màu đen ở nhà xe sáng nay, móc khóa hình tròn inox trơn không khắc chữ.',
       NULL,
       'REJECTED',
       '2026-10-08 16:40:00'
FROM `ItemPost` p
JOIN `User` u ON LOWER(u.`Email`) = LOWER('2451120205@ut.edu.vn')
WHERE p.`Title` = 'Nhặt được chìa khóa Smartkey Honda rơi ở lối đi Nhà giữ xe Sinh viên'
  AND NOT EXISTS (
      SELECT 1 FROM `ClaimRequest` cr
      WHERE cr.`PostID` = p.`PostID` AND cr.`ClaimantUserID` = u.`UserID`
  )
LIMIT 1;
INSERT INTO `ClaimRequest` (`PostID`, `ClaimantUserID`, `ProofDescription`, `ProofAttachmentUrl`, `Status`, `ProcessedAt`)
SELECT p.`PostID`,
       u.`UserID`,
       'Củ sạc Apple 67W của tôi có quấn lò xo nhựa xoắn màu trắng xám ở hai đầu cáp Type-C để chống gãy và dưới cạnh chân cắm có chấm sơn xanh nhỏ đánh dấu.',
       NULL,
       'ACCEPTED',
       '2026-11-06 08:50:00'
FROM `ItemPost` p
JOIN `User` u ON LOWER(u.`Email`) = LOWER('hai.lm@ut.edu.vn')
WHERE p.`Title` = 'Nhặt được củ sạc MacBook 67W kèm cáp Type-C tại Phòng B302 Tòa B'
  AND NOT EXISTS (
      SELECT 1 FROM `ClaimRequest` cr
      WHERE cr.`PostID` = p.`PostID` AND cr.`ClaimantUserID` = u.`UserID`
  )
LIMIT 1;
INSERT INTO `ClaimRequest` (`PostID`, `ClaimantUserID`, `ProofDescription`, `ProofAttachmentUrl`, `Status`, `ProcessedAt`)
SELECT p.`PostID`,
       u.`UserID`,
       'Em là Võ Ngọc Bảo Trân (MSSV 2351050064), sinh ngày 14/08/2005, quê quán tại TP. Quy Nhơn, Bình Định. Bao nhựa đựng CCCD có dán một tem tròn màu vàng ở góc dưới.',
       '/seed-images/proof-student-portal.svg',
       'ACCEPTED',
       '2026-11-12 14:15:00'
FROM `ItemPost` p
JOIN `User` u ON LOWER(u.`Email`) = LOWER('2351050064@ut.edu.vn')
WHERE p.`Title` = 'Tiếp nhận Căn cước công dân gắn chip nhặt tại Sảnh Tầng 1 Tòa A'
  AND NOT EXISTS (
      SELECT 1 FROM `ClaimRequest` cr
      WHERE cr.`PostID` = p.`PostID` AND cr.`ClaimantUserID` = u.`UserID`
  )
LIMIT 1;
INSERT INTO `ClaimRequest` (`PostID`, `ClaimantUserID`, `ProofDescription`, `ProofAttachmentUrl`, `Status`, `ProcessedAt`)
SELECT p.`PostID`,
       u.`UserID`,
       'Ví mini của mình hiệu Forever Young màu hồng phấn, bên trong có thẻ tích điểm Highlands Coffee, vé tập xe buýt tuyến số 08 và ảnh thẻ 3x4 nền xanh của Phan Khánh Linh (K24).',
       '/seed-images/proof-student-portal.svg',
       'SUBMITTED',
       NULL
FROM `ItemPost` p
JOIN `User` u ON LOWER(u.`Email`) = LOWER('2451120205@ut.edu.vn')
WHERE p.`Title` = 'Nhặt được ví mini nữ màu hồng pastel tại Khu vực ăn uống Căn tin trường'
  AND NOT EXISTS (
      SELECT 1 FROM `ClaimRequest` cr
      WHERE cr.`PostID` = p.`PostID` AND cr.`ClaimantUserID` = u.`UserID`
  )
LIMIT 1;
INSERT INTO `ClaimRequest` (`PostID`, `ClaimantUserID`, `ProofDescription`, `ProofAttachmentUrl`, `Status`, `ProcessedAt`)
SELECT p.`PostID`,
       u.`UserID`,
       'Em là Đào Trung Tuấn (2251120001). Mặt trong nắp trượt máy Casio fx-580VN X của em có dán mảnh giấy note màu vàng ghi công thức xác suất thống kê và dòng chữ Lớp CN22A.',
       NULL,
       'SUBMITTED',
       NULL
FROM `ItemPost` p
JOIN `User` u ON LOWER(u.`Email`) = LOWER('2251120001@ut.edu.vn')
WHERE p.`Title` = 'Lưu kho máy tính Casio fx-580VN X để quên tại Phòng B302 Tòa B'
  AND NOT EXISTS (
      SELECT 1 FROM `ClaimRequest` cr
      WHERE cr.`PostID` = p.`PostID` AND cr.`ClaimantUserID` = u.`UserID`
  )
LIMIT 1;
INSERT INTO `ClaimRequest` (`PostID`, `ClaimantUserID`, `ProofDescription`, `ProofAttachmentUrl`, `Status`, `ProcessedAt`)
SELECT p.`PostID`,
       u.`UserID`,
       'Chìa khóa Smartkey xe Vario của em gắn chung thẻ từ thang máy chung cư màu xanh dương có in dãy số 0008492156, em có đính kèm ảnh chụp thẻ nhựa gốc lúc mới nhận phòng.',
       '/seed-images/proof-receipt-box.svg',
       'SUBMITTED',
       NULL
FROM `ItemPost` p
JOIN `User` u ON LOWER(u.`Email`) = LOWER('2151010089@ut.edu.vn')
WHERE p.`Title` = 'Lưu kho chìa khóa Smartkey Honda kèm thẻ từ xanh tại Nhà giữ xe Sinh viên'
  AND NOT EXISTS (
      SELECT 1 FROM `ClaimRequest` cr
      WHERE cr.`PostID` = p.`PostID` AND cr.`ClaimantUserID` = u.`UserID`
  )
LIMIT 1;
INSERT INTO `ClaimRequest` (`PostID`, `ClaimantUserID`, `ProofDescription`, `ProofAttachmentUrl`, `Status`, `ProcessedAt`)
SELECT p.`PostID`,
       u.`UserID`,
       CONCAT('Tai nghe AirPods Pro 2 của mình đặt tên Bluetooth là Khoi AirPods, trên móc sắt vỏ silicon xanh ngọc có treo charm nhựa hình quả bơ nhỏ, số serial trên nắp hộp kết thúc bằng LKKT.', CHAR(10 USING utf8mb4), CHAR(10 USING utf8mb4), '[ESCALATED_TO_ADMIN]: Hiện có 2 sinh viên cùng gửi yêu cầu nhận chiếc AirPods Pro 2 này với mô tả khá sát nhau, nhờ Phòng CTSV kết nối trực tiếp với iPhone của từng bạn để đối chiếu tự động và phân xử giúp mình.'),
       NULL,
       'SUBMITTED',
       NULL
FROM `ItemPost` p
JOIN `User` u ON LOWER(u.`Email`) = LOWER('2351120118@ut.edu.vn')
WHERE p.`Title` = 'Nhặt được hộp tai nghe AirPods Pro 2 vỏ silicon xanh ngọc tại Phòng A201'
  AND NOT EXISTS (
      SELECT 1 FROM `ClaimRequest` cr
      WHERE cr.`PostID` = p.`PostID` AND cr.`ClaimantUserID` = u.`UserID`
  )
LIMIT 1;
INSERT INTO `ClaimRequest` (`PostID`, `ClaimantUserID`, `ProofDescription`, `ProofAttachmentUrl`, `Status`, `ProcessedAt`)
SELECT p.`PostID`,
       u.`UserID`,
       CONCAT('Hộp AirPods Pro 2 vỏ xanh ngọc của mình cũng bị rơi sáng thứ Tư ở dãy bàn đầu phòng A201, mình còn giữ vỏ hộp giấy mua tại CellphoneS kèm hóa đơn điện tử trùng số serial để đối chiếu trực tiếp.', CHAR(10 USING utf8mb4), CHAR(10 USING utf8mb4), '[ESCALATED_TO_ADMIN]: Tác giả bài đăng chuyển tiếp đồng thời cả 2 hồ sơ Claim của hộp AirPods Pro 2 lên Ban Quản trị / Phòng CTSV để kiểm tra kết nối thiết bị và đối chiếu vỏ hộp gốc tại văn phòng.'),
       '/seed-images/proof-receipt-box.svg',
       'SUBMITTED',
       NULL
FROM `ItemPost` p
JOIN `User` u ON LOWER(u.`Email`) = LOWER('2451120205@ut.edu.vn')
WHERE p.`Title` = 'Nhặt được hộp tai nghe AirPods Pro 2 vỏ silicon xanh ngọc tại Phòng A201'
  AND NOT EXISTS (
      SELECT 1 FROM `ClaimRequest` cr
      WHERE cr.`PostID` = p.`PostID` AND cr.`ClaimantUserID` = u.`UserID`
  )
LIMIT 1;
INSERT INTO `ClaimRequest` (`PostID`, `ClaimantUserID`, `ProofDescription`, `ProofAttachmentUrl`, `Status`, `ProcessedAt`)
SELECT p.`PostID`,
       u.`UserID`,
       'Cho mình hỏi có phải trên thân bình dán hình logo đội bóng Manchester United và sticker mèo đen không ạ, mình cũng bị thất lạc một bình hồng tương tự tuần trước.',
       NULL,
       'REJECTED',
       '2026-11-28 09:10:00'
FROM `ItemPost` p
JOIN `User` u ON LOWER(u.`Email`) = LOWER('2251040156@ut.edu.vn')
WHERE p.`Title` = 'Nhặt được bình giữ nhiệt Lock&Lock màu hồng phấn dán sticker tại Phòng A201'
  AND NOT EXISTS (
      SELECT 1 FROM `ClaimRequest` cr
      WHERE cr.`PostID` = p.`PostID` AND cr.`ClaimantUserID` = u.`UserID`
  )
LIMIT 1;
