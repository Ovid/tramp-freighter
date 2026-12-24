/**
 * @fileoverview Connects the app's notification queue to the toasts that
 * NotificationList draws.
 */

import { useNotificationContext } from '@context/NotificationContext';

import { NotificationList } from '@components/NotificationList.jsx';

export function NotificationContainer() {
  const ctx = useNotificationContext();

  if (!ctx) return null;

  return (
    <NotificationList
      notifications={ctx.notifications}
      pauseNotification={ctx.pauseNotification}
      resumeNotification={ctx.resumeNotification}
      dismissNotification={ctx.dismissNotification}
    />
  );
}
