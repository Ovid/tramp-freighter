import { useNotificationContext } from '@context/NotificationContext';
import { useT } from '@hooks/useLocale.js';

import styles from './NotificationContainer.module.css';

// Keyed by Notification.type, which is a plain string
/** @type {Record<string, string|undefined>} */
const NOTIFICATION_PREFIXES = {
  info: '\u2139 ',
  success: '\u2713 ',
  error: '\u26A0 ',
};

export function NotificationContainer() {
  const ctx = useNotificationContext();
  const t = useT();

  if (!ctx || ctx.notifications.length === 0) return null;

  return (
    <div
      className={styles.notificationContainer}
      aria-live="polite"
      data-notifications
    >
      {ctx.notifications.map((notification) => (
        <div
          key={notification.id}
          className={[
            styles.notification,
            styles[`notification-${notification.type}`],
            notification.fadeOut && styles.fadeOut,
          ]
            .filter(Boolean)
            .join(' ')}
          onMouseEnter={() => ctx.pauseNotification(notification.id)}
          onMouseLeave={() => ctx.resumeNotification(notification.id)}
          onFocus={() => ctx.pauseNotification(notification.id)}
          onBlur={() => ctx.resumeNotification(notification.id)}
        >
          <span className={styles.notificationMessage}>
            {NOTIFICATION_PREFIXES[notification.type] || ''}
            {notification.message}
          </span>
          <button
            className={styles.notificationDismiss}
            onClick={() => ctx.dismissNotification(notification.id)}
            aria-label={t('components.notification.dismiss')}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
