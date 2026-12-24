/**
 * @fileoverview The notification queue: how long each toast stays, and what
 * waits behind it.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

import { NOTIFICATION_CONFIG } from '@components/ui-config.js';

/**
 * Times are in ms. A timer is paused while its timeoutId is null; `remaining`
 * is what was left at `startTime`, or once paused, what is left.
 *
 * @typedef {{id: number, message: string, duration: number, type: string, fadeOut: boolean}} Notification
 * @typedef {{timeoutId: ReturnType<typeof setTimeout>|null, startTime: number, remaining: number, notificationId: number}} NotificationTimer
 */

/**
 * The notifications on screen, one at a time, and the calls that show, pause,
 * resume, and dismiss them. Each fades out after its duration.
 */
export function useNotification() {
  const [notifications, setNotifications] = useState(
    /** @type {Notification[]} */ ([])
  );
  const queueRef = useRef(/** @type {Notification[]} */ ([]));
  const isShowingRef = useRef(false);
  const nextIdRef = useRef(0);
  // The active auto-dismiss timer, kept so hover can pause it
  const timerRef = useRef(/** @type {NotificationTimer|null} */ (null));
  const fadeTimerRef = useRef(
    /** @type {ReturnType<typeof setTimeout>|null} */ (null)
  );

  const fadeOutAndRemove = useCallback(
    /**
     * @param {number} id
     * @param {() => void} afterRemove - Runs once it is gone
     */
    (id, afterRemove) => {
      // A second fade would overwrite this handle, so clearNotifications could
      // no longer cancel the first
      if (fadeTimerRef.current !== null) return;
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, fadeOut: true } : n))
      );
      fadeTimerRef.current = setTimeout(() => {
        fadeTimerRef.current = null;
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        afterRemove();
      }, NOTIFICATION_CONFIG.FADE_DURATION);
    },
    []
  );

  const processQueue = useCallback(
    function showNextQueued() {
      const notification = queueRef.current.shift();
      if (!notification) {
        isShowingRef.current = false;
        return;
      }

      isShowingRef.current = true;

      setNotifications((prev) => [...prev, notification]);

      const startTime = Date.now();
      const timeoutId = setTimeout(() => {
        timerRef.current = null;
        fadeOutAndRemove(notification.id, showNextQueued);
      }, notification.duration);

      timerRef.current = {
        timeoutId,
        startTime,
        remaining: notification.duration,
        notificationId: notification.id,
      };
    },
    [fadeOutAndRemove]
  );

  const showNotification = useCallback(
    /**
     * @param {string} message
     * @param {number} duration - In ms
     * @param {string} type - 'error', 'success', or 'info'
     */
    (message, duration, type) => {
      const notification = {
        id: nextIdRef.current++,
        message,
        duration,
        type,
        fadeOut: false,
      };

      queueRef.current.push(notification);

      if (!isShowingRef.current) {
        processQueue();
      }
    },
    [processQueue]
  );

  const showError = useCallback(
    /**
     * @param {string} message
     * @param {number} duration - In ms
     */
    (message, duration = NOTIFICATION_CONFIG.DEFAULT_ERROR_DURATION) => {
      showNotification(message, duration, 'error');
    },
    [showNotification]
  );

  const showSuccess = useCallback(
    /**
     * @param {string} message
     * @param {number} duration - In ms
     */
    (message, duration = NOTIFICATION_CONFIG.DEFAULT_SUCCESS_DURATION) => {
      showNotification(message, duration, 'success');
    },
    [showNotification]
  );

  const showInfo = useCallback(
    /**
     * @param {string} message
     * @param {number} duration - In ms; as long as an error by default, because
     *   an info notice is usually important
     */
    (message, duration = NOTIFICATION_CONFIG.DEFAULT_ERROR_DURATION) => {
      showNotification(message, duration, 'info');
    },
    [showNotification]
  );

  const pauseNotification = useCallback(
    /**
     * Holds the notification on screen, as while it is hovered or focused.
     *
     * @param {number} id
     */
    (id) => {
      const timer = timerRef.current;
      if (timer && timer.notificationId === id && timer.timeoutId !== null) {
        clearTimeout(timer.timeoutId);
        const elapsed = Date.now() - timer.startTime;
        timer.remaining = Math.max(0, timer.remaining - elapsed);
        timer.timeoutId = null;
      }
    },
    []
  );

  const resumeNotification = useCallback(
    /** @param {number} id */
    (id) => {
      const timer = timerRef.current;
      if (timer && timer.notificationId === id && timer.timeoutId === null) {
        const remaining = timer.remaining;
        const startTime = Date.now();
        const timeoutId = setTimeout(() => {
          timerRef.current = null;
          fadeOutAndRemove(id, () => processQueue());
        }, remaining);

        timerRef.current = {
          timeoutId,
          startTime,
          remaining,
          notificationId: id,
        };
      }
    },
    [fadeOutAndRemove, processQueue]
  );

  const dismissNotification = useCallback(
    /** @param {number} id */
    (id) => {
      const timer = timerRef.current;
      if (timer && timer.notificationId === id) {
        if (timer.timeoutId !== null) {
          clearTimeout(timer.timeoutId);
        }
        timerRef.current = null;
      }
      // Auto-dismiss may have started the fade already; dropping it without
      // going on to the next would stall the queue
      if (fadeTimerRef.current !== null) {
        clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        processQueue();
        return;
      }
      fadeOutAndRemove(id, () => processQueue());
    },
    [fadeOutAndRemove, processQueue]
  );

  const clearNotifications = useCallback(
    /** Drops the waiting notifications too, not only the one on screen. */
    () => {
      if (timerRef.current && timerRef.current.timeoutId !== null) {
        clearTimeout(timerRef.current.timeoutId);
      }
      timerRef.current = null;
      if (fadeTimerRef.current !== null) {
        clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      queueRef.current = [];
      isShowingRef.current = false;
      setNotifications([]);
    },
    []
  );

  // Pending dismiss and fade timers would otherwise outlive the provider
  useEffect(() => clearNotifications, [clearNotifications]);

  return {
    notifications,
    showNotification,
    showError,
    showSuccess,
    showInfo,
    pauseNotification,
    resumeNotification,
    dismissNotification,
    clearNotifications,
  };
}
