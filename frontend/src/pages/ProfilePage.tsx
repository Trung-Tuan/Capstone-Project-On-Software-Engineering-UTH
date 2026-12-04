import { useState, useEffect, type FormEvent } from 'react';
import { userService } from '@services/userService';
import { useAuth } from '@hooks/useAuth';
import type { User } from '@types';
import LoadingSpinner from '@components/ui/LoadingSpinner/LoadingSpinner';
import styles from './ProfilePage.module.css';

export default function ProfilePage() {
  const { user: authUser, refreshUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(authUser);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [fullName, setFullName] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    userService.getProfile()
      .then(u => {
        setProfile(u);
        setFullName(u.fullName || (u as any).name || '');
        setPhoneNumber(u.phoneNumber || '');
      })
      .catch(() => {
        if (authUser) {
          setProfile(authUser);
          setFullName(authUser.fullName || (authUser as any).name || '');
          setPhoneNumber(authUser.phoneNumber || '');
        }
      })
      .finally(() => setLoading(false));
  }, [authUser]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const updated = await userService.updateProfile({
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim() || undefined,
      });
      setProfile(updated);
      await refreshUser();
      setSuccessMsg('Cập nhật thông tin hồ sơ thành công!');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      setErrorMsg(error.response?.data?.message || error.message || 'Cập nhật hồ sơ thất bại.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-16)' }}>
        <LoadingSpinner />
      </div>
    );
  }

  const initial = (fullName || 'U').charAt(0).toUpperCase();

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.card}>
        <div className={styles.header}>
          {profile?.avatarUrl ? (
            <img src={profile.avatarUrl} alt={fullName} className={styles.avatar} />
          ) : (
            <div className={styles.avatarFallback}>{initial}</div>
          )}
          <div className={styles.userInfo}>
            <div className={styles.userName}>{fullName || 'Người dùng UTH'}</div>
            <div className={styles.userEmail}>{profile?.email}</div>
            <div>
              <span className={styles.roleBadge}>
                {profile?.role === 'ADMIN' ? '⚡ Quản trị viên' : '🎓 Sinh viên / Cán bộ UTH'}
              </span>
            </div>
          </div>
        </div>

        {successMsg && (
          <div className={styles.successAlert}>
            ✅ {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className={styles.errorAlert}>
            ⚠️ {errorMsg}
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="email">
              Email trường (Không thể thay đổi)
            </label>
            <input
              id="email"
              type="email"
              className={styles.input}
              value={profile?.email || ''}
              disabled
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="fullName">
              Họ và tên *
            </label>
            <input
              id="fullName"
              type="text"
              className={styles.input}
              required
              value={fullName}
              onChange={e => setFullName(e.target.value)}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="studentId">
              Mã số sinh viên (MSSV)
            </label>
            <input
              id="studentId"
              type="text"
              className={styles.input}
              value={profile?.studentId || ''}
              disabled
              placeholder="Chưa cập nhật"
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="phoneNumber">
              Số điện thoại liên hệ
            </label>
            <input
              id="phoneNumber"
              type="tel"
              className={styles.input}
              placeholder="0912345678"
              value={phoneNumber}
              onChange={e => setPhoneNumber(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={saving || !fullName.trim()}
          >
            {saving ? 'Đang lưu…' : '💾 Lưu thay đổi hồ sơ'}
          </button>
        </form>
      </div>
    </div>
  );
}
