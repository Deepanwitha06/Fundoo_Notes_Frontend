import React, { useState, useEffect, useRef } from 'react';
import {
  loadScheduledReminders,
  loadDismissedReminderMap,
  markReminderDismissed,
  showDesktopNotification,
  playAlertChime,
} from '../utils/reminderManager';

/**
 * Global polling banner displaying prominent alert cards, playing chimes,
 * and issuing desktop notifications when scheduled note reminders become due.
 *
 * @author Deepanwitha
 */
export const ReminderNotification = () => {
  const [dueAlerts, setDueAlerts] = useState([]);
  const notifiedNoteIdsRef = useRef({});

  useEffect(() => {
    const evaluateDueReminders = () => {
      const scheduledReminders = loadScheduledReminders();
      const dismissedMap = loadDismissedReminderMap();
      const currentTimestamp = new Date();
      const activeDueAlerts = [];

      Object.values(scheduledReminders).forEach((reminderEntry) => {
        const scheduledDate = new Date(reminderEntry.reminderTime);
        if (scheduledDate <= currentTimestamp && !dismissedMap[reminderEntry.noteId]) {
          activeDueAlerts.push({
            id: reminderEntry.noteId,
            title: reminderEntry.noteTitle,
            time: scheduledDate.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            date: scheduledDate.toLocaleDateString([], {
              month: 'short',
              day: 'numeric',
            }),
          });

          if (!notifiedNoteIdsRef.current[reminderEntry.noteId]) {
            notifiedNoteIdsRef.current[reminderEntry.noteId] = true;
            playAlertChime();
            showDesktopNotification(
              `Reminder: ${reminderEntry.noteTitle}`,
              `It is time for your Fundoo Note scheduled at ${scheduledDate.toLocaleTimeString()}`
            );
          }
        }
      });

      setDueAlerts(activeDueAlerts);
    };

    evaluateDueReminders();
    const pollingTimer = setInterval(evaluateDueReminders, 1000);
    return () => clearInterval(pollingTimer);
  }, []);

  const handleDismissAlert = (noteId) => {
    markReminderDismissed(noteId);
    setDueAlerts((previousAlerts) =>
      previousAlerts.filter((alertItem) => alertItem.id !== noteId)
    );
  };

  if (dueAlerts.length === 0) return null;

  return (
    <div className="prominent-alert-overlay">
      {dueAlerts.map((alertItem) => (
        <div key={alertItem.id} className="prominent-alert-card">
          <div className="alert-bell-pulse">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="#FFFFFF">
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
            </svg>
          </div>

          <div className="alert-content">
            <div className="alert-badge-top">
              Reminder Alert • {alertItem.date} at {alertItem.time}
            </div>
            <h3 className="alert-note-title">{alertItem.title}</h3>
            <p className="alert-desc">It is time for your scheduled reminder!</p>
          </div>

          <div className="alert-actions">
            <button
              type="button"
              className="btn btn-alert-dismiss"
              onClick={() => handleDismissAlert(alertItem.id)}
            >
              Dismiss
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ReminderNotification;
