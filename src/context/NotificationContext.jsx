/**
 * @fileoverview Shares one notification queue across the app, so any component
 * can add to it.
 */

import { createContext, useContext } from 'react';

import { useNotification } from '@hooks/useNotification';

const NotificationContext = createContext(
  /** @type {ReturnType<typeof useNotification>|null} */ (null)
);

/**
 * @param {object} props
 * @param {import('react').ReactNode} props.children
 */
export function NotificationProvider({ children }) {
  const notification = useNotification();

  return (
    <NotificationContext.Provider value={notification}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotificationContext() {
  return useContext(NotificationContext);
}
