/**
 * @fileoverview Draws notification toasts. The queue and its timing live in
 * useNotification.
 */

import { useT } from '@hooks/useLocale.js';

import styles from './NotificationContainer.module.css';

// Keyed by Notification.type, which is a plain string
/** @type {Record<string, string|undefined>} */
const NOTIFICATION_PREFIXES = {
  info: '\u2139 ',
  success: '\u2713 ',
  error: '\u26A0 ',
};

/**
 * The toasts themselves, drawn from whatever list it is given. Kept apart
 * from NotificationContainer so tests can draw any list, including ones the
 * queue only reaches through timing.
 *
 * @param {Pick<ReturnType<typeof import('@hooks/useNotification').useNotification>, 'notifications' | 'pauseNotification' | 'resumeNotification' | 'dismissNotification'>} props
 */
export function NotificationList({
  notifications,
  pauseNotification,
  resumeNotification,
  dismissNotification,
}) {
  const t = useT();

  if (notifications.length === 0) return null;

  return (
    <div
      className={styles.notificationContainer}
      aria-live="polite"
      data-notifications
    >
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={[
            styles.notification,
            styles[`notification-${notification.type}`],
            notification.fadeOut && styles.fadeOut,
          ]
            .filter(Boolean)
            .join(' ')}
          onMouseEnter={() => pauseNotification(notification.id)}
          onMouseLeave={() => resumeNotification(notification.id)}
          onFocus={() => pauseNotification(notification.id)}
          onBlur={() => resumeNotification(notification.id)}
        >
          <span className={styles.notificationMessage}>
            {NOTIFICATION_PREFIXES[notification.type] || ''}
            {notification.message}
          </span>
          <button
            className={styles.notificationDismiss}
            onClick={() => dismissNotification(notification.id)}
            aria-label={t('components.notification.dismiss')}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
