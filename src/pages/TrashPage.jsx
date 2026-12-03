import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import NoteCard from '../components/NoteCard';
import {
  fetchAllNotes,
  toggleNoteTrash,
  filterNotesByQuery,
} from '../services/noteService';

/**
 * Trash view displaying trashed notes with one-click restore functionality.
 *
 * @author Deepanwitha
 */
export const TrashPage = () => {
  const { searchQuery } = useOutletContext() || { searchQuery: '' };
  const [notesList, setNotesList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let isCancelled = false;

    const loadTrashedNotes = async () => {
      try {
        const fetchedNotes = await fetchAllNotes();
        if (!isCancelled) {
          setNotesList(Array.isArray(fetchedNotes) ? fetchedNotes : []);
          setLoadError('');
        }
      } catch (fetchError) {
        console.error('Failed to load trash notes', fetchError);
        if (!isCancelled) {
          setLoadError('Unable to load trashed notes.');
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadTrashedNotes();
    return () => {
      isCancelled = true;
    };
  }, []);

  const handleRestoreNote = async (noteId) => {
    try {
      await toggleNoteTrash(noteId);
      setNotesList((previousNotes) =>
        previousNotes.filter((noteItem) => noteItem.id !== noteId)
      );
    } catch (restoreError) {
      console.error('Failed to restore note', restoreError);
    }
  };

  const trashedNotes = notesList.filter((noteItem) => noteItem.trashed);
  const filteredNotes = filterNotesByQuery(trashedNotes, searchQuery);

  return (
    <div className="trash-page">
      <div className="trash-header-banner">
        <em>Notes in Trash will be kept until deleted permanently or restored.</em>
      </div>

      {loadError && <div className="alert-banner alert-error">{loadError}</div>}

      {isLoading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <span>Loading trash...</span>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="notes-empty-state">
          <svg viewBox="0 0 24 24" width="80" height="80" fill="#e0e0e0">
            <path d="M15 4V3H9v1H4v2h1v13c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V6h1V4h-5zm2 15H7V6h10v13z" />
          </svg>
          <p className="empty-message-text">No notes in Trash</p>
        </div>
      ) : (
        <div className="notes-grid">
          {filteredNotes.map((noteItem) => (
            <NoteCard
              key={noteItem.id}
              note={noteItem}
              onToggleTrash={handleRestoreNote}
              isTrashView={true}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TrashPage;
