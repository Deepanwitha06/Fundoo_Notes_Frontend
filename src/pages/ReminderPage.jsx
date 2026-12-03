import React, { useState, useEffect, useCallback } from 'react';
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

/**
 * Reminders page allowing users to schedule RabbitMQ reminder notifications on active notes.
 *
 * @author Deepanwitha
 */
export const ReminderPage = () => {
  const { searchQuery } = useOutletContext() || { searchQuery: '' };
  const [notesList, setNotesList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [selectedReminderNote, setSelectedReminderNote] = useState(null);

  const loadReminderCandidates = useCallback(async () => {
    try {
      setIsLoading(true);
      const fetchedNotes = await fetchAllNotes();
      setNotesList(Array.isArray(fetchedNotes) ? fetchedNotes : []);
      setLoadError('');
    } catch (fetchError) {
      console.error('Failed to load notes for reminders', fetchError);
      setLoadError('Unable to load notes.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReminderCandidates();
  }, [loadReminderCandidates]);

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

  const activeNotes = notesList.filter((noteItem) => !noteItem.trashed && !noteItem.archived);
  const filteredNotes = filterNotesByQuery(activeNotes, searchQuery);

  return (
    <div className="reminders-page">
      <div className="page-header">
        <h2 className="page-title">Reminders</h2>
        <p className="page-subtext">
          Select a note to schedule a reminder notification via RabbitMQ.
        </p>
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
          <span>Loading notes...</span>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="notes-empty-state">
          <svg viewBox="0 0 24 24" width="80" height="80" fill="#e0e0e0">
            <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
          </svg>
          <p className="empty-message-text">No notes available to set reminders</p>
        </div>
      ) : (
        <div className="notes-grid">
          {filteredNotes.map((noteItem) => (
            <NoteCard
              key={noteItem.id}
              note={noteItem}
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
          onSuccess={(successText) => setStatusMessage(successText)}
        />
      )}
    </div>
  );
};

export default ReminderPage;
