import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import NoteCard from '../components/NoteCard';
import ReminderModal from '../components/ReminderModal';
import {
  fetchAllNotes,
  toggleNoteArchive,
  toggleNoteTrash,
  toggleNotePin,
  filterNotesByQuery,
} from '../services/noteService';
import {
  loadScheduledReminders,
  deleteScheduledReminder,
  requestDesktopNotificationPermission,
  playAlertChime,
  showDesktopNotification,
} from '../utils/reminderManager';

/**
 * Reminders page listing notes with active scheduled reminders and offering
 * browser notification permission and alert-testing controls.
 *
 * @author Deepanwitha
 */
export const ReminderPage = () => {
  const { searchQuery } = useOutletContext() || { searchQuery: '' };
  const [notesList, setNotesList] = useState([]);
  const [scheduledReminders, setScheduledReminders] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [selectedReminderNote, setSelectedReminderNote] = useState(null);
  const [notificationPermission, setNotificationPermission] = useState(
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  const syncRemindersFromStorage = () => {
    setScheduledReminders(loadScheduledReminders());
  };

  useEffect(() => {
    let isCancelled = false;

    const loadNotesAndReminders = async () => {
      try {
        const fetchedNotes = await fetchAllNotes();
        if (!isCancelled) {
          setNotesList(Array.isArray(fetchedNotes) ? fetchedNotes : []);
          setScheduledReminders(loadScheduledReminders());
          setLoadError('');
        }
      } catch (fetchError) {
        console.error('Failed to load notes for reminders', fetchError);
        if (!isCancelled) {
          setLoadError('Unable to load notes.');
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadNotesAndReminders();
    return () => {
      isCancelled = true;
    };
  }, []);

  const handleEnableDesktopAlerts = async () => {
    const permissionResult = await requestDesktopNotificationPermission();
    setNotificationPermission(permissionResult);
    if (permissionResult === 'granted') {
      setStatusMessage('Desktop notifications are now enabled!');
      playAlertChime();
      showDesktopNotification(
        'Notifications Enabled',
        'You will now receive desktop alerts for scheduled Fundoo reminders.'
      );
    }
  };

  const handleTriggerTestAlert = () => {
    playAlertChime();
    showDesktopNotification(
      'Test Reminder Alert',
      'This is how your Fundoo Notes reminder sounds and looks!'
    );
    setStatusMessage('Test chime & desktop notification triggered!');
  };

  const handleTogglePin = async (noteId) => {
    try {
      const updatedNote = await toggleNotePin(noteId);
      setNotesList((previousNotes) =>
        previousNotes.map((noteItem) =>
          noteItem.id === noteId ? { ...noteItem, pinned: updatedNote.pinned } : noteItem
        )
      );
    } catch (pinError) {
      console.error('Failed to toggle pin', pinError);
    }
  };

  const handleToggleArchive = async (noteId) => {
    try {
      const updatedNote = await toggleNoteArchive(noteId);
      setNotesList((previousNotes) =>
        previousNotes.map((noteItem) =>
          noteItem.id === noteId ? { ...noteItem, archived: updatedNote.archived } : noteItem
        )
      );
    } catch (archiveError) {
      console.error('Failed to toggle archive', archiveError);
    }
  };

  const handleToggleTrash = async (noteId) => {
    try {
      const updatedNote = await toggleNoteTrash(noteId);
      setNotesList((previousNotes) =>
        previousNotes.map((noteItem) =>
          noteItem.id === noteId ? { ...noteItem, trashed: updatedNote.trashed } : noteItem
        )
      );
    } catch (trashError) {
      console.error('Failed to toggle trash', trashError);
    }
  };

  const handleRemoveReminder = (noteId) => {
    deleteScheduledReminder(noteId);
    syncRemindersFromStorage();
    setStatusMessage('Reminder removed successfully');
  };

  const notesWithReminders = notesList.filter(
    (noteItem) => !noteItem.trashed && scheduledReminders[noteItem.id]
  );
  const filteredNotes = filterNotesByQuery(notesWithReminders, searchQuery);

  return (
    <div className="reminders-page">
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h2 className="page-title">Reminders</h2>
            <p className="page-subtext">
              Active scheduled reminder alerts (backed by RabbitMQ broker and live browser notifications).
            </p>
          </div>

          <div className="header-controls">
            {notificationPermission !== 'granted' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleEnableDesktopAlerts}
              >
                Enable Desktop Alerts
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleTriggerTestAlert}
              title="Test chime and notification right now"
            >
              Test Alert Now
            </button>
          </div>
        </div>
      </div>

      {loadError && <div className="alert-banner alert-error">{loadError}</div>}
      {statusMessage && (
        <div className="alert-banner alert-success">
          {statusMessage}
          <button
            type="button"
            style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer' }}
            onClick={() => setStatusMessage('')}
          >
            ×
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <span>Loading reminders...</span>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="notes-empty-state">
          <svg viewBox="0 0 24 24" width="80" height="80" fill="#e0e0e0">
            <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
          </svg>
          <p className="empty-message-text">Notes with upcoming reminders appear here</p>
        </div>
      ) : (
        <div className="notes-grid">
          {filteredNotes.map((noteItem) => (
            <NoteCard
              key={noteItem.id}
              note={noteItem}
              reminderData={scheduledReminders[noteItem.id]}
              onRemoveReminder={handleRemoveReminder}
              onTogglePin={handleTogglePin}
              onToggleArchive={handleToggleArchive}
              onToggleTrash={handleToggleTrash}
              onOpenReminder={(targetNote) => setSelectedReminderNote(targetNote)}
            />
          ))}
        </div>
      )}

      {selectedReminderNote && (
        <ReminderModal
          note={selectedReminderNote}
          onClose={() => setSelectedReminderNote(null)}
          onSuccess={(successText) => {
            setStatusMessage(successText);
            syncRemindersFromStorage();
          }}
        />
      )}
    </div>
  );
};

export default ReminderPage;
