import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import NoteEditor from '../components/NoteEditor';
import NoteList from '../components/NoteList';
import ReminderModal from '../components/ReminderModal';
import {
  fetchAllNotes,
  createNoteRecord,
  toggleNotePin,
  toggleNoteArchive,
  toggleNoteTrash,
  filterNotesByQuery,
} from '../services/noteService';
import { loadScheduledReminders, deleteScheduledReminder } from '../utils/reminderManager';

/**
 * Primary notes dashboard displaying the note creation editor,
 * pinned/unpinned active note grids, and live reminder countdown badges.
 *
 * @author Deepanwitha
 */
export const DashboardPage = () => {
  const { searchQuery } = useOutletContext() || { searchQuery: '' };
  const [notesList, setNotesList] = useState([]);
  const [scheduledReminders, setScheduledReminders] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [selectedReminderNote, setSelectedReminderNote] = useState(null);

  const syncRemindersFromStorage = () => {
    setScheduledReminders(loadScheduledReminders());
  };

  useEffect(() => {
    let isCancelled = false;

    const loadInitialNotes = async () => {
      try {
        const fetchedNotes = await fetchAllNotes();
        if (!isCancelled) {
          setNotesList(Array.isArray(fetchedNotes) ? fetchedNotes : []);
          setScheduledReminders(loadScheduledReminders());
          setLoadError('');
        }
      } catch (fetchError) {
        console.error('Failed to load notes', fetchError);
        if (!isCancelled) {
          setLoadError('Unable to load notes. Please check connection.');
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadInitialNotes();
    return () => {
      isCancelled = true;
    };
  }, []);

  const handleCreateNote = async ({ title, description, pinned }) => {
    const createdNote = await createNoteRecord({ title, description });
    if (pinned && createdNote?.id) {
      const pinnedNote = await toggleNotePin(createdNote.id);
      setNotesList((previousNotes) => [pinnedNote, ...previousNotes]);
    } else if (createdNote) {
      setNotesList((previousNotes) => [createdNote, ...previousNotes]);
    }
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
      console.error('Failed to pin note', pinError);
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
      console.error('Failed to archive note', archiveError);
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
      console.error('Failed to trash note', trashError);
    }
  };

  const handleRemoveReminder = (noteId) => {
    deleteScheduledReminder(noteId);
    syncRemindersFromStorage();
    setStatusMessage('Reminder removed');
  };

  const activeNotes = notesList.filter((noteItem) => !noteItem.trashed && !noteItem.archived);
  const matchingNotes = filterNotesByQuery(activeNotes, searchQuery);
  const pinnedNotes = matchingNotes.filter((noteItem) => noteItem.pinned);
  const otherNotes = matchingNotes.filter((noteItem) => !noteItem.pinned);
  const trimmedQuery = (searchQuery || '').trim();

  return (
    <div className="dashboard-page">
      <NoteEditor onAddNote={handleCreateNote} />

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
          <span>Loading notes...</span>
        </div>
      ) : (
        <NoteList
          pinnedNotes={pinnedNotes}
          otherNotes={otherNotes}
          reminders={scheduledReminders}
          onRemoveReminder={handleRemoveReminder}
          onTogglePin={handleTogglePin}
          onToggleArchive={handleToggleArchive}
          onToggleTrash={handleToggleTrash}
          onOpenReminder={(targetNote) => setSelectedReminderNote(targetNote)}
          emptyMessage={
            trimmedQuery
              ? `No notes matching "${trimmedQuery}"`
              : 'Notes you add appear here'
          }
        />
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

export default DashboardPage;
