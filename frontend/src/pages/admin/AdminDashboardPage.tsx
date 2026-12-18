import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@constants/index';
import { adminService } from '@services/clfsService';
import type { AdminStatistics } from '@/types';
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CalendarIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ClipboardListIcon,
  InboxIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from '@components/ui/Icons/Icons';
import styles from './AdminDashboardPage.module.css';

const MONTHS = Array.from({ length: 12 }, (_, idx) => idx + 1);
const YEARS = [2024, 2025, 2026];

export default function AdminDashboardPage() {
  const now = new Date();
  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [year, setYear] = useState<number>(
    YEARS.includes(now.getFullYear()) ? now.getFullYear() : 2026,
  );
  const [stats, setStats] = useState<AdminStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg('');
    adminService
      .getStatistics(month, year)
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) {
          setErrorMsg((err as { message?: string })?.message || 'Không thể tải báo cáo thống kê từ máy chủ');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [month, year]);

  const maxMonthlyVal = stats
    ? Math.max(
        1,
        ...stats.monthlyTrend.flatMap((m) => [m.lostCount, m.foundCount, m.returnedCount]),
      )
    : 1;

  const maxHotspotVal = stats
    ? Math.max(1, ...stats.hotspots.map((h) => h.lostCount))
    : 1;

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>
            <ChartBarIcon size={15} />
            Báo cáo &amp; Phân tích điểm nóng UTH
          </span>
          <h1 className={styles.title}>Tổng quan hệ thống CLFS</h1>
          <p className={styles.subtitle}>
            Thống kê tỷ lệ hoàn trả và các khu vực hay thất lạc đồ tại Đại học GTVT TP.HCM.
            Số liệu tự động loại trừ tin <strong>Chờ duyệt</strong> và <strong>Bị từ chối</strong> (BR-RPT-01).
          </p>
        </div>

        <div className={styles.filterBar} role="group" aria-label="Lọc kỳ báo cáo">
          <div className={styles.filterField}>
            <label htmlFor="stats-month" className={styles.filterLabel}>
              <CalendarIcon size={14} /> Tháng
            </label>
            <select
              id="stats-month"
              className="form-select"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  Tháng {m}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.filterField}>
            <label htmlFor="stats-year" className={styles.filterLabel}>
              Năm
            </label>
            <select
              id="stats-year"
              className="form-select"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {errorMsg ? (
        <div className="error-summary" role="alert">
          <div className="error-summary-title">{errorMsg}</div>
        </div>
      ) : loading || !stats ? (
        <div className={styles.kpiGrid} aria-busy="true">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={`card ${styles.kpiSkeleton} skeleton`} />
          ))}
        </div>
      ) : (
        <>
          {/* 4 KPI Summary Cards */}
          <section className={styles.kpiGrid} aria-label="Chỉ số tổng quan">
            <article className={`card ${styles.kpiCard} ${styles.kpiTeal}`}>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>Tỷ lệ hoàn trả</span>
                <span className={`${styles.kpiIcon} ${styles.iconTeal}`}>
                  <CheckCircleIcon size={18} />
                </span>
              </div>
              <div className={`${styles.kpiValue} tabular-nums`}>
                {stats.returnRatePercent}%
              </div>
              <p className={styles.kpiMeta}>
                <strong className="tabular-nums">{stats.totalReturnedPosts}</strong> /{' '}
                <span className="tabular-nums">{stats.totalApprovedPosts}</span> tin hợp lệ đã trao trả
              </p>
            </article>

            <article className={`card ${styles.kpiCard} ${styles.kpiAmber}`}>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>Tin chờ kiểm duyệt</span>
                <span className={`${styles.kpiIcon} ${styles.iconAmber}`}>
                  <ClipboardListIcon size={18} />
                </span>
              </div>
              <div className={`${styles.kpiValue} tabular-nums`}>
                {stats.pendingModerationCount}
              </div>
              <Link to={ROUTES.ADMIN_POSTS} className={styles.kpiLink}>
                <span>Vào hàng đợi duyệt</span>
                <ArrowRightIcon size={14} />
              </Link>
            </article>

            <article className={`card ${styles.kpiCard} ${styles.kpiRed}`}>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>Claim tranh chấp</span>
                <span className={`${styles.kpiIcon} ${styles.iconRed}`}>
                  <InboxIcon size={18} />
                </span>
              </div>
              <div className={`${styles.kpiValue} tabular-nums`}>
                {stats.disputedClaimsCount}
              </div>
              <Link to={ROUTES.ADMIN_CLAIMS} className={styles.kpiLink}>
                <span>Xử lý tranh chấp</span>
                <ArrowRightIcon size={14} />
              </Link>
            </article>

            <article className={`card ${styles.kpiCard} ${styles.kpiBlue}`}>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>Phân bổ Mất / Nhặt</span>
                <span className={`${styles.kpiIcon} ${styles.iconBlue}`}>
                  <ShieldCheckIcon size={18} />
                </span>
              </div>
              <div className={`${styles.kpiValue} tabular-nums`}>
                {stats.totalLostPosts} / {stats.totalFoundPosts}
              </div>
              <p className={styles.kpiMeta}>
                Tin Mất đồ (LOST) vs Tin Nhặt được (FOUND)
              </p>
            </article>
          </section>

          {/* 2-Column Accessible Charts Grid */}
          <div className={styles.chartsGrid}>
            {/* Chart 1: Monthly Return Trend */}
            <section className={`card ${styles.chartCard}`} aria-labelledby="trend-chart-title">
              <div className={styles.chartHeader}>
                <div>
                  <h2 id="trend-chart-title" className={styles.chartTitle}>
                    Xu hướng hoạt động 6 tháng gần nhất
                  </h2>
                  <p className={styles.chartDesc}>
                    Kỳ báo cáo: Tháng {stats.month}/{stats.year} — So sánh tin Mất, Nhặt và Đã hoàn trả
                  </p>
                </div>
              </div>

              <div className={styles.legend} aria-label="Chú giải biểu đồ">
                <span className={styles.legendItem}>
                  <span className={`${styles.legendSwatch} ${styles.swatchLost}`} />
                  Mất đồ (LOST)
                </span>
                <span className={styles.legendItem}>
                  <span className={`${styles.legendSwatch} ${styles.swatchFound}`} />
                  Nhặt được (FOUND)
                </span>
                <span className={styles.legendItem}>
                  <span className={`${styles.legendSwatch} ${styles.swatchReturned}`} />
                  Đã hoàn trả
                </span>
              </div>

              <div className={styles.barChart} role="img" aria-label={`Biểu đồ cột xu hướng 6 tháng tính đến tháng ${stats.month} năm ${stats.year}`}>
                {stats.monthlyTrend.map((point) => {
                  const lostH = Math.max(8, Math.round((point.lostCount / maxMonthlyVal) * 100));
                  const foundH = Math.max(8, Math.round((point.foundCount / maxMonthlyVal) * 100));
                  const retH = Math.max(8, Math.round((point.returnedCount / maxMonthlyVal) * 100));
                  return (
                    <div key={point.month} className={styles.barGroup}>
                      <div className={styles.barColumns}>
                        <div className={styles.barColWrap} title={`Mất đồ: ${point.lostCount}`}>
                          <span className={`${styles.barNum} tabular-nums`}>{point.lostCount}</span>
                          <div
                            className={`${styles.barRect} ${styles.barLost}`}
                            style={{ height: `${lostH}%` }}
                          />
                        </div>
                        <div className={styles.barColWrap} title={`Nhặt được: ${point.foundCount}`}>
                          <span className={`${styles.barNum} tabular-nums`}>{point.foundCount}</span>
                          <div
                            className={`${styles.barRect} ${styles.barFound}`}
                            style={{ height: `${foundH}%` }}
                          />
                        </div>
                        <div className={styles.barColWrap} title={`Đã hoàn trả: ${point.returnedCount}`}>
                          <span className={`${styles.barNum} tabular-nums`}>{point.returnedCount}</span>
                          <div
                            className={`${styles.barRect} ${styles.barReturned}`}
                            style={{ height: `${retH}%` }}
                          />
                        </div>
                      </div>
                      <div className={styles.barXAxis}>
                        <span className={styles.barMonth}>{point.month}</span>
                        <span className={`${styles.ratePill} tabular-nums`}>{point.returnRate}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Chart 2: UTH Hotspot Ranking */}
            <section className={`card ${styles.chartCard}`} aria-labelledby="hotspot-chart-title">
              <div className={styles.chartHeader}>
                <div>
                  <h2 id="hotspot-chart-title" className={styles.chartTitle}>
                    Top Điểm nóng thất lạc tại UTH
                  </h2>
                  <p className={styles.chartDesc}>
                    Sắp xếp giảm dần theo tần suất ghi nhận để tăng cường cảnh báo &amp; tuần tra
                  </p>
                </div>
              </div>

              {stats.hotspots.length === 0 ? (
                <p className={styles.chartDesc} style={{ paddingBlock: '2rem', textAlign: 'center' }}>
                  Chưa có bài đăng hợp lệ nào trong cơ sở dữ liệu để xếp hạng điểm nóng.
                </p>
              ) : (
                <ol className={styles.hotspotList}>
                  {stats.hotspots.map((spot, idx) => {
                    const pct = Math.max(10, Math.round((spot.lostCount / maxHotspotVal) * 100));
                    const returnPct =
                      spot.lostCount > 0 ? Math.round((spot.returnedCount / spot.lostCount) * 100) : 0;
                    const isTopAlert = idx < 2;
                    return (
                      <li key={spot.locationId} className={styles.hotspotItem}>
                        <div className={styles.hotspotRowTop}>
                          <div className={styles.hotspotNameWrap}>
                            <span
                              className={`${styles.rankBadge} ${isTopAlert ? styles.rankAlert : ''} tabular-nums`}
                            >
                              #{idx + 1}
                            </span>
                            <div>
                              <div className={styles.hotspotZone}>{spot.roomZone}</div>
                              <div className={styles.hotspotBuilding}>
                                <MapPinIcon size={12} /> {spot.buildingName}
                              </div>
                            </div>
                          </div>
                          <div className={styles.hotspotNumbers}>
                            <strong className="tabular-nums">{spot.lostCount} vụ</strong>
                            <span className="tabular-nums">Hoàn trả {returnPct}%</span>
                          </div>
                        </div>
                        <div className={styles.progressTrack} aria-hidden="true">
                          <div
                            className={`${styles.progressFill} ${isTopAlert ? styles.fillRed : styles.fillTeal}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          </div>

          {/* Accessible Data Table Breakdown for Screen Readers & Detailed Audit */}
          <section className={styles.tableSection} aria-labelledby="hotspot-table-title">
            <div className={styles.sectionHeader}>
              <div>
                <h2 id="hotspot-table-title" className={styles.sectionTitle}>
                  Bảng chi tiết Điểm nóng theo Tòa nhà / Khu vực
                </h2>
                <p className={styles.sectionDesc}>
                  Dữ liệu đối chiếu chính thức cho Đội Bảo vệ và Phòng Công tác Sinh viên (CTSV).
                </p>
              </div>
              <div className={styles.quickNote}>
                <AlertTriangleIcon size={15} />
                <span>Không tính bài PENDING / REJECTED</span>
              </div>
            </div>

            <div
              className="table-wrapper"
              tabIndex={0}
              role="region"
              aria-labelledby="hotspot-table-title"
            >
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Hạng</th>
                    <th scope="col">Tòa nhà / Khu vực</th>
                    <th scope="col">Phòng / Điểm nóng</th>
                    <th scope="col">Tổng vụ ghi nhận</th>
                    <th scope="col">Đã hoàn trả</th>
                    <th scope="col">Tỷ lệ hoàn trả</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.hotspots.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                        Chưa có dữ liệu điểm nóng trong cơ sở dữ liệu.
                      </td>
                    </tr>
                  ) : (
                    stats.hotspots.map((spot, idx) => {
                      const rate =
                        spot.lostCount > 0 ? Math.round((spot.returnedCount / spot.lostCount) * 100) : 0;
                      return (
                        <tr key={spot.locationId}>
                          <th scope="row" data-label="Hạng" className="tabular-nums">
                            #{idx + 1}
                          </th>
                          <td data-label="Tòa nhà / Khu vực">{spot.buildingName}</td>
                          <td data-label="Phòng / Điểm nóng">
                            <strong>{spot.roomZone}</strong>
                          </td>
                          <td data-label="Tổng vụ ghi nhận" className="tabular-nums">
                            {spot.lostCount}
                          </td>
                          <td data-label="Đã hoàn trả" className="tabular-nums">
                            {spot.returnedCount}
                          </td>
                          <td data-label="Tỷ lệ hoàn trả">
                            <span
                              className={`badge tabular-nums ${
                                rate >= 70 ? 'badge-found' : rate >= 50 ? 'badge-pending' : 'badge-lost'
                              }`}
                            >
                              {rate}%
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
