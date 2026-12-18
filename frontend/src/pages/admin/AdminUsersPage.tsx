import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CATALOG_ROLES, ROLE_LABELS, formatFloorLabel } from '@constants/index';
import { useAuth } from '@contexts/AuthContext';
import { useToast } from '@contexts/ToastContext';
import { adminService, catalogService } from '@services/clfsService';
import type { CategoryInfo, LocationInfo, User, UserRole, UserStatus } from '@/types';
import Modal from '@components/ui/Modal/Modal';
import {
  AlertTriangleIcon,
  BuildingIcon,
  CategoryIcon,
  EditIcon,
  LockIcon,
  PlusIcon,
  SearchIcon,
  TagIcon,
  UnlockIcon,
  UsersIcon,
} from '@components/ui/Icons/Icons';
import styles from './AdminUsersPage.module.css';

type ManagementTab = 'USERS' | 'CATALOG';

const ALL_ROLES: UserRole[] = ['STUDENT', 'STAFF', 'SECURITY', 'SAC', 'ADMIN'];
const CATEGORY_ICON_OPTIONS = [
  { value: 'electronics', label: 'Điện tử' },
  { value: 'documents', label: 'Giấy tờ / Thẻ' },
  { value: 'wallet', label: 'Ví tiền' },
  { value: 'keys', label: 'Chìa khóa' },
  { value: 'bag', label: 'Balo / Túi xách' },
  { value: 'other', label: 'Đồ vật khác' },
];

export default function AdminUsersPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const canManageUsers = user?.role === 'ADMIN';
  const canManageCatalog = Boolean(user && CATALOG_ROLES.includes(user.role));

  const [activeTab, setActiveTab] = useState<ManagementTab>(
    canManageUsers ? 'USERS' : canManageCatalog ? 'CATALOG' : 'USERS',
  );

  // Users state (UC-14 / FR-ADM-04)
  const [users, setUsers] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | UserStatus>('ALL');
  const [lockTarget, setLockTarget] = useState<User | null>(null);
  const [savingUser, setSavingUser] = useState(false);

  // Catalog state (UC-13 / FR-ADM-03)
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [locations, setLocations] = useState<LocationInfo[]>([]);
  const [locSearch, setLocSearch] = useState('');

  // Category modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryInfo | null>(null);
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState('other');
  const [catError, setCatError] = useState('');

  // Location modal
  const [locModalOpen, setLocModalOpen] = useState(false);
  const [editingLoc, setEditingLoc] = useState<LocationInfo | null>(null);
  const [locBuilding, setLocBuilding] = useState('');
  const [locFloor, setLocFloor] = useState('');
  const [locRoom, setLocRoom] = useState('');
  const [locError, setLocError] = useState('');

  const loadUsers = async () => {
    try {
      const list = await adminService.getUsers();
      setUsers(list);
    } catch (err) {
      showToast((err as { message?: string })?.message || 'Không thể tải danh sách người dùng từ CSDL', 'error');
    }
  };

  const loadCatalogs = async (forceRefresh = false) => {
    try {
      const [cats, locs] = await Promise.all([
        catalogService.getCategories(forceRefresh),
        catalogService.getLocations(forceRefresh),
      ]);
      setCategories(cats);
      setLocations(locs);
    } catch (err) {
      showToast((err as { message?: string })?.message || 'Không thể tải danh mục và địa điểm từ CSDL', 'error');
    }
  };

  useEffect(() => {
    void loadUsers();
    void loadCatalogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredUsers = useMemo(() => {
    const kw = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (!kw) return true;
      return (
        u.fullName.toLowerCase().includes(kw) ||
        u.email.toLowerCase().includes(kw) ||
        (u.studentId ?? '').toLowerCase().includes(kw)
      );
    });
  }, [users, userSearch, statusFilter]);

  const filteredLocations = useMemo(() => {
    const kw = locSearch.trim().toLowerCase();
    if (!kw) return locations;
    return locations.filter(
      (l) =>
        l.buildingName.toLowerCase().includes(kw) ||
        (l.floor ?? '').toLowerCase().includes(kw) ||
        formatFloorLabel(l.floor).toLowerCase().includes(kw) ||
        l.roomZone.toLowerCase().includes(kw),
    );
  }, [locations, locSearch]);

  const handleConfirmToggleStatus = async () => {
    if (!lockTarget || !user) return;
    const nextStatus: UserStatus = lockTarget.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    setSavingUser(true);
    try {
      await adminService.updateUserStatus(lockTarget.userId, nextStatus);
      showToast(
        nextStatus === 'LOCKED'
          ? `Đã khóa tài khoản ${lockTarget.email}`
          : `Đã mở khóa tài khoản ${lockTarget.email}`,
        nextStatus === 'LOCKED' ? 'warning' : 'success',
      );
      setLockTarget(null);
      await loadUsers();
    } catch (err) {
      showToast((err as { message?: string })?.message || 'Không thể cập nhật trạng thái', 'error');
    } finally {
      setSavingUser(false);
    }
  };

  const handleRoleChange = async (target: User, role: UserRole) => {
    if (!user || !canManageUsers) return;
    try {
      await adminService.updateUserRole(target.userId, role);
      showToast(`Đã cập nhật vai trò ${target.fullName} thành ${ROLE_LABELS[role]}`, 'success');
      await loadUsers();
    } catch (err) {
      showToast((err as { message?: string })?.message || 'Không thể đổi vai trò', 'error');
    }
  };

  // Category modal handlers
  const openCategoryModal = (cat?: CategoryInfo) => {
    setEditingCat(cat ?? null);
    setCatName(cat?.categoryName ?? '');
    setCatIcon(cat?.icon ?? 'other');
    setCatError('');
    setCatModalOpen(true);
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await catalogService.saveCategory({
        categoryId: editingCat?.categoryId,
        categoryName: catName,
        icon: catIcon,
      });
      showToast(editingCat ? 'Đã cập nhật danh mục' : 'Đã thêm danh mục mới', 'success');
      setCatModalOpen(false);
      await loadCatalogs(true);
    } catch (err) {
      setCatError((err as { message?: string })?.message || 'Không thể lưu danh mục');
    }
  };

  // Location modal handlers
  const openLocationModal = (loc?: LocationInfo) => {
    setEditingLoc(loc ?? null);
    setLocBuilding(loc?.buildingName ?? '');
    setLocFloor(loc?.floor ?? '');
    setLocRoom(loc?.roomZone ?? '');
    setLocError('');
    setLocModalOpen(true);
  };

  const handleSaveLocation = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await catalogService.saveLocation({
        locationId: editingLoc?.locationId,
        buildingName: locBuilding,
        floor: locFloor,
        roomZone: locRoom,
      });
      showToast(editingLoc ? 'Đã cập nhật địa điểm UTH' : 'Đã thêm địa điểm UTH mới', 'success');
      setLocModalOpen(false);
      await loadCatalogs(true);
    } catch (err) {
      setLocError((err as { message?: string })?.message || 'Không thể lưu địa điểm');
    }
  };

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>
            <UsersIcon size={15} />
            Quản trị tài khoản &amp; Danh mục chuẩn UTH (UC-13 &amp; UC-14)
          </span>
          <h1 className={styles.title}>Người dùng &amp; Danh mục chuẩn hóa</h1>
          <p className={styles.subtitle}>
            Khóa/mở khóa tài khoản vi phạm (FR-ADM-04 — dành cho ADMIN) và quản lý Danh mục đồ vật
            cùng {locations.length} Địa điểm khuôn viên UTH (FR-ADM-03 — dành cho ADMIN &amp; Phòng CTSV).
          </p>
        </div>
      </header>

      {/* Main Section Tabs */}
      <div className={styles.tabs} role="tablist" aria-label="Phân hệ quản trị">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'USERS'}
          className={`${styles.tabBtn} ${activeTab === 'USERS' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('USERS')}
        >
          <UsersIcon size={16} />
          <span>Người dùng ({users.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'CATALOG'}
          className={`${styles.tabBtn} ${activeTab === 'CATALOG' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('CATALOG')}
        >
          <BuildingIcon size={16} />
          <span>Danh mục ({categories.length}) &amp; Địa điểm ({locations.length})</span>
        </button>
      </div>

      {/* TAB 1: USER MANAGEMENT (UC-14) */}
      {activeTab === 'USERS' && (
        <section className={styles.section} aria-label="Quản lý tài khoản người dùng">
          {!canManageUsers && user && (
            <div className={styles.rbacNotice} role="status">
              <AlertTriangleIcon size={16} />
              <span>
                Vai trò <strong>{ROLE_LABELS[user.role]}</strong> chỉ có quyền xem danh sách. Chỉ{' '}
                <strong>Quản trị viên (ADMIN)</strong> mới được phép khóa/mở khóa hoặc thay đổi vai trò
                tài khoản theo ma trận phân quyền SRS v2.0.
              </span>
            </div>
          )}

          <div className={styles.toolbar}>
            <div className={styles.searchBox}>
              <SearchIcon size={16} className={styles.searchIcon} />
              <label htmlFor="admin-user-search" className="sr-only">
                Tìm kiếm tài khoản theo họ tên, email hoặc MSSV
              </label>
              <input
                id="admin-user-search"
                type="search"
                className={`form-input ${styles.searchInput}`}
                placeholder="Tìm theo Họ tên, Email @ut.edu.vn hoặc MSSV..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </div>

            <div className={styles.filterPills} role="group" aria-label="Lọc trạng thái tài khoản">
              {(['ALL', 'ACTIVE', 'LOCKED'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`${styles.pillBtn} ${statusFilter === st ? styles.pillActive : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st === 'ALL' ? 'Tất cả' : st === 'ACTIVE' ? 'Đang hoạt động' : 'Đã bị khóa'}
                </button>
              ))}
            </div>
          </div>

          <div
            className="table-wrapper"
            tabIndex={0}
            role="region"
            aria-label="Danh sách tài khoản người dùng UTH"
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Người dùng</th>
                  <th scope="col">MSSV / Mã CB</th>
                  <th scope="col">Vai trò</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const isSelf = u.userId === user?.userId;
                  return (
                    <tr key={u.userId}>
                      <th scope="row" data-label="Người dùng">
                        <div className={styles.userCell}>
                          <div className={styles.userNameRow}>
                            <strong>{u.fullName}</strong>
                            {isSelf && <span className="badge badge-teal">Bạn</span>}
                          </div>
                          <span className={styles.mutedText}>{u.email}</span>
                        </div>
                      </th>
                      <td data-label="MSSV / Mã CB" className="mono">
                        {u.studentId || '—'}
                      </td>
                      <td data-label="Vai trò">
                        {canManageUsers && !isSelf ? (
                          <select
                            aria-label={`Vai trò của ${u.fullName}`}
                            className={`form-select ${styles.roleSelect}`}
                            value={u.role}
                            onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                          >
                            {ALL_ROLES.map((r) => (
                              <option key={r} value={r}>
                                {ROLE_LABELS[r]}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="badge badge-teal">{ROLE_LABELS[u.role]}</span>
                        )}
                      </td>
                      <td data-label="Trạng thái">
                        <span className={`badge ${u.status === 'ACTIVE' ? 'badge-found' : 'badge-rejected'}`}>
                          {u.status === 'ACTIVE' ? 'Đang hoạt động' : 'Đã khóa (LOCKED)'}
                        </span>
                      </td>
                      <td data-label="Thao tác">
                        {canManageUsers ? (
                          <button
                            type="button"
                            className={`btn btn-sm ${u.status === 'ACTIVE' ? 'btn-danger' : 'btn-success'}`}
                            disabled={isSelf}
                            title={isSelf ? 'Không thể tự khóa tài khoản đang đăng nhập' : undefined}
                            onClick={() => setLockTarget(u)}
                          >
                            {u.status === 'ACTIVE' ? (
                              <>
                                <LockIcon size={14} />
                                <span>Khóa tài khoản</span>
                              </>
                            ) : (
                              <>
                                <UnlockIcon size={14} />
                                <span>Mở khóa</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <span className={styles.mutedText}>Chỉ xem</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 2: CATEGORIES & LOCATIONS CATALOG (UC-13) */}
      {activeTab === 'CATALOG' && (
        <div className={styles.catalogWrap}>
          {!canManageCatalog && user && (
            <div className={styles.rbacNotice} role="status">
              <AlertTriangleIcon size={16} />
              <span>
                Vai trò <strong>{ROLE_LABELS[user.role]}</strong> chỉ có quyền tra cứu danh mục. Quyền
                thêm/chỉnh sửa Danh mục &amp; Địa điểm chuẩn UTH dành cho{' '}
                <strong>Phòng CTSV (SAC)</strong> và <strong>Quản trị viên (ADMIN)</strong>.
              </span>
            </div>
          )}

          {/* Categories Card */}
          <section className={`card ${styles.catalogCard}`} aria-labelledby="cat-heading">
            <div className={styles.cardHeader}>
              <div>
                <h2 id="cat-heading" className={styles.cardTitle}>
                  <TagIcon size={18} /> Danh mục đồ vật chuẩn ({categories.length})
                </h2>
                <p className={styles.cardDesc}>
                  Đảm bảo tên danh mục duy nhất để đồng bộ bộ lọc tìm kiếm và biểu đồ thống kê.
                </p>
              </div>
              {canManageCatalog && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => openCategoryModal()}
                >
                  <PlusIcon size={15} />
                  <span>Thêm danh mục</span>
                </button>
              )}
            </div>

            <div className={styles.catGrid}>
              {categories.map((cat) => (
                <div key={cat.categoryId} className={styles.catItem}>
                  <div className={styles.catLeft}>
                    <span className={styles.catIconBox}>
                      <CategoryIcon icon={cat.icon} size={18} />
                    </span>
                    <div>
                      <div className={styles.catName}>{cat.categoryName}</div>
                      <span className="mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        ID #{cat.categoryId}
                      </span>
                    </div>
                  </div>
                  {canManageCatalog && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => openCategoryModal(cat)}
                      aria-label={`Chỉnh sửa danh mục ${cat.categoryName}`}
                    >
                      <EditIcon size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Locations Card */}
          <section className={`card ${styles.catalogCard}`} aria-labelledby="loc-heading">
            <div className={styles.cardHeader}>
              <div>
                <h2 id="loc-heading" className={styles.cardTitle}>
                  <BuildingIcon size={18} /> Địa điểm khuôn viên UTH ({locations.length})
                </h2>
                <p className={styles.cardDesc}>
                  Chống trùng lặp theo tổ hợp Tòa nhà + Tầng + Phòng/Khu vực (BR-ADM-02).
                </p>
              </div>
              {canManageCatalog && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => openLocationModal()}
                >
                  <PlusIcon size={15} />
                  <span>Thêm địa điểm</span>
                </button>
              )}
            </div>

            <div className={styles.searchBox}>
              <SearchIcon size={16} className={styles.searchIcon} />
              <label htmlFor="admin-loc-search" className="sr-only">
                Tìm kiếm địa điểm UTH
              </label>
              <input
                id="admin-loc-search"
                type="search"
                className={`form-input ${styles.searchInput}`}
                placeholder="Lọc nhanh theo Tòa nhà A/B/C/E, Thư viện, Căn tin, Phòng..."
                value={locSearch}
                onChange={(e) => setLocSearch(e.target.value)}
              />
            </div>

            <div
              className={`table-wrapper ${styles.locTableScroll}`}
              tabIndex={0}
              role="region"
              aria-labelledby="loc-heading"
            >
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">ID</th>
                    <th scope="col">Tòa nhà / Cơ sở</th>
                    <th scope="col">Tầng</th>
                    <th scope="col">Phòng / Khu vực</th>
                    {canManageCatalog && <th scope="col">Thao tác</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredLocations.map((loc) => (
                    <tr key={loc.locationId}>
                      <th scope="row" data-label="ID" className="mono">
                        #{loc.locationId}
                      </th>
                      <td data-label="Tòa nhà / Cơ sở">
                        <strong>{loc.buildingName}</strong>
                      </td>
                      <td data-label="Tầng">{loc.floor ? formatFloorLabel(loc.floor) : '—'}</td>
                      <td data-label="Phòng / Khu vực">{loc.roomZone}</td>
                      {canManageCatalog && (
                        <td data-label="Thao tác">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openLocationModal(loc)}
                          >
                            <EditIcon size={14} />
                            <span>Sửa</span>
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* Modal: Lock / Unlock User */}
      <Modal
        isOpen={Boolean(lockTarget)}
        onClose={() => setLockTarget(null)}
        title={lockTarget?.status === 'ACTIVE' ? 'Khóa tài khoản vi phạm' : 'Mở khóa tài khoản'}
        subtitle={lockTarget ? `${lockTarget.fullName} (${lockTarget.email})` : undefined}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              autoFocus
              onClick={() => setLockTarget(null)}
            >
              Hủy
            </button>
            <button
              type="button"
              className={lockTarget?.status === 'ACTIVE' ? 'btn btn-danger' : 'btn btn-success'}
              disabled={savingUser}
              onClick={handleConfirmToggleStatus}
            >
              {lockTarget?.status === 'ACTIVE' ? 'Xác nhận Khóa' : 'Xác nhận Mở khóa'}
            </button>
          </>
        }
      >
        <p className={styles.modalText}>
          {lockTarget?.status === 'ACTIVE'
            ? 'Tài khoản bị khóa (LOCKED) sẽ lập tức mất quyền đăng nhập, đăng tin mới và gửi yêu cầu Claim (Mã lỗi 1010) cho đến khi Quản trị viên mở khóa lại.'
            : 'Khôi phục quyền đăng nhập và tương tác bình thường trên hệ thống CLFS cho tài khoản này?'}
        </p>
      </Modal>

      {/* Modal: Add/Edit Category */}
      <Modal
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title={editingCat ? 'Chỉnh sửa danh mục đồ vật' : 'Thêm danh mục đồ vật mới'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setCatModalOpen(false)}>
              Hủy
            </button>
            <button type="submit" form="cat-form" className="btn btn-primary">
              Lưu danh mục
            </button>
          </>
        }
      >
        <form id="cat-form" onSubmit={handleSaveCategory} className={styles.modalForm} noValidate>
          <div className="form-field">
            <label htmlFor="cat-name" className="form-label">
              Tên danh mục <span className="form-required">*</span>
            </label>
            <input
              id="cat-name"
              type="text"
              className="form-input"
              value={catName}
              aria-invalid={Boolean(catError)}
              onChange={(e) => {
                setCatName(e.target.value);
                setCatError('');
              }}
              placeholder="VD: Dụng cụ học tập / Sách vở"
            />
            {catError && (
              <span className="form-error" role="alert">
                {catError}
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="cat-icon" className="form-label">
              Nhóm biểu tượng hiển thị
            </label>
            <select
              id="cat-icon"
              className="form-select"
              value={catIcon}
              onChange={(e) => setCatIcon(e.target.value)}
            >
              {CATEGORY_ICON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      {/* Modal: Add/Edit Location */}
      <Modal
        isOpen={locModalOpen}
        onClose={() => setLocModalOpen(false)}
        title={editingLoc ? 'Chỉnh sửa địa điểm UTH' : 'Thêm địa điểm UTH mới'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setLocModalOpen(false)}>
              Hủy
            </button>
            <button type="submit" form="loc-form" className="btn btn-primary">
              Lưu địa điểm
            </button>
          </>
        }
      >
        <form id="loc-form" onSubmit={handleSaveLocation} className={styles.modalForm} noValidate>
          {locError && (
            <div className="error-summary" role="alert">
              <div className="error-summary-title">{locError}</div>
            </div>
          )}

          <div className="form-field">
            <label htmlFor="loc-building" className="form-label">
              Tòa nhà / Cơ sở <span className="form-required">*</span>
            </label>
            <input
              id="loc-building"
              type="text"
              className="form-input"
              value={locBuilding}
              onChange={(e) => setLocBuilding(e.target.value)}
              placeholder="VD: Tòa nhà A, Cơ sở 3 (Quận 12)..."
            />
          </div>

          <div className="form-field">
            <label htmlFor="loc-floor" className="form-label">
              Tầng (tùy chọn)
            </label>
            <input
              id="loc-floor"
              type="text"
              className="form-input"
              value={locFloor}
              onChange={(e) => setLocFloor(e.target.value)}
              placeholder="VD: 1, 2, Trệt, Ngoài trời..."
            />
          </div>

          <div className="form-field">
            <label htmlFor="loc-room" className="form-label">
              Phòng / Khu vực cụ thể <span className="form-required">*</span>
            </label>
            <input
              id="loc-room"
              type="text"
              className="form-input"
              value={locRoom}
              onChange={(e) => setLocRoom(e.target.value)}
              placeholder="VD: Phòng A204, Hội trường lớn..."
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
