import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import NoteCard from '../components/NoteCard';
import {
  fetchAllNotes,
  toggleNoteArchive,
  toggleNoteTrash,
  filterNotesByQuery,
} from '../services/noteService';

/**
 * Archive view displaying archived, non-trashed notes with unarchive and trash actions.
 *
 * @author Deepanwitha
 */
export const ArchivePage = () => {
  const { searchQuery } = useOutletContext() || { searchQuery: '' };
  const [notesList, setNotesList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let isCancelled = false;

    const loadArchivedNotes = async () => {
      try {
        const fetchedNotes = await fetchAllNotes();
        if (!isCancelled) {
          setNotesList(Array.isArray(fetchedNotes) ? fetchedNotes : []);
          setLoadError('');
        }
      } catch (fetchError) {
        console.error('Failed to load archived notes', fetchError);
        if (!isCancelled) {
          setLoadError('Unable to load archived notes.');
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadArchivedNotes();
    return () => {
      isCancelled = true;
    };
  }, []);

  const handleUnarchiveNote = async (noteId) => {
    try {
      await toggleNoteArchive(noteId);
      setNotesList((previousNotes) =>
        previousNotes.filter((noteItem) => noteItem.id !== noteId)
      );
    } catch (archiveError) {
      console.error('Failed to unarchive note', archiveError);
    }
  };

  const handleMoveToTrash = async (noteId) => {
    try {
      await toggleNoteTrash(noteId);
      setNotesList((previousNotes) =>
        previousNotes.filter((noteItem) => noteItem.id !== noteId)
      );
    } catch (trashError) {
      console.error('Failed to trash note', trashError);
    }
  };

  const archivedNotes = notesList.filter(
    (noteItem) => noteItem.archived && !noteItem.trashed
  );
  const filteredNotes = filterNotesByQuery(archivedNotes, searchQuery);

  return (
    <div className="archive-page">
      <div className="page-header">
        <h2 className="page-title">Archive</h2>
      </div>

      {loadError && <div className="alert-banner alert-error">{loadError}</div>}

      {isLoading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <span>Loading archive...</span>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="notes-empty-state">
          <svg viewBox="0 0 24 24" width="80" height="80" fill="#e0e0e0">
            <path d="M20.54 5.23l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.16.55L3.46 5.23C3.17 5.57 3 6.02 3 6.5V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.48-.17-.93-.46-1.27zM12 17.5L6.5 12H10v-2h4v2h3.5L12 17.5zM5.12 5l.81-1h12l.94 1H5.12z" />
          </svg>
          <p className="empty-message-text">Your archived notes appear here</p>
        </div>
      ) : (
        <div className="notes-grid">
          {filteredNotes.map((noteItem) => (
            <NoteCard
              key={noteItem.id}
              note={noteItem}
              onToggleArchive={handleUnarchiveNote}
              onToggleTrash={handleMoveToTrash}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ArchivePage;
