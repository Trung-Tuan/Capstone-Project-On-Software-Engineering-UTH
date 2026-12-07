import { Link } from 'react-router-dom';
import { POST_STATUS_META, formatDateVN, formatLocationLabel } from '@constants/index';
import { CalendarIcon, CategoryIcon, MapPinIcon, ShieldCheckIcon } from '@components/ui/Icons/Icons';
import type { Post } from '@/types';
import styles from './PostCard.module.css';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const isLost = post.itemType === 'LOST';
  const isReturned = post.status === 'RESOLVED' || post.status === 'CLAIMED';
  const statusMeta = POST_STATUS_META[post.status];
  const thumb = post.imageUrls[0];

  return (
    <article className={styles.card}>
      <Link to={`/posts/${post.postId}`} className={styles.cardLink}>
        <div className={styles.media}>
          {thumb ? (
            <img src={thumb} alt={post.title} className={styles.img} loading="lazy" />
          ) : (
            <div className={`${styles.placeholder} ${isLost ? styles.placeholderLost : styles.placeholderFound}`}>
              <CategoryIcon icon={post.category?.icon} size={36} />
              <span>{post.category?.categoryName ?? 'Đồ thất lạc'}</span>
            </div>
          )}

          {/* Top semantic badges (SRS Mục 5.1: Đỏ = Mất đồ, Xanh lá = Nhặt được) */}
          <div className={styles.badgeOverlay}>
            <span className={`badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
              <span className={styles.dot} aria-hidden="true" />
              {isLost ? 'Mất đồ' : 'Nhặt được'}
            </span>

            {post.isStoragePost && (
              <span className="badge badge-teal">
                <ShieldCheckIcon size={12} />
                Kho trường
              </span>
            )}

            {(isReturned || post.status === 'PENDING' || post.status === 'REJECTED') && (
              <span className={`badge ${statusMeta.badgeClass}`}>{statusMeta.label}</span>
            )}
          </div>
        </div>

        <div className={styles.body}>
          <div className={styles.categoryRow}>
            <span className={styles.categoryTag}>
              <CategoryIcon icon={post.category?.icon} size={14} />
              {post.category?.categoryName}
            </span>
            <span className={`${styles.dateText} tabular-nums`}>
              <CalendarIcon size={13} />
              {formatDateVN(post.incidentDate)}
            </span>
          </div>

          <h3 className={styles.title}>{post.title}</h3>

          <p className={styles.excerpt}>{post.description}</p>

          <div className={styles.footer}>
            <span className={styles.location} title={formatLocationLabel(post.location)}>
              <MapPinIcon size={14} />
              <span>{post.location.buildingName} — {post.location.roomZone}</span>
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
