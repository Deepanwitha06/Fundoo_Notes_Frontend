import React, { useState, useRef, useEffect, useCallback } from 'react';

/**
 * Expandable note creation bar supporting title, body, pin toggle,
 * and automatic save on outside click.
 *
 * @author Deepanwitha
 */
export const NoteEditor = ({ onAddNote }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteDescription, setNoteDescription] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const editorContainerRef = useRef(null);

  const handleSaveNote = useCallback(async () => {
    if (!noteTitle.trim() && !noteDescription.trim()) {
      setIsExpanded(false);
      return;
    }

    const resolvedTitle = noteTitle.trim() || 'Untitled';
    setIsSubmitting(true);
    try {
      await onAddNote({
        title: resolvedTitle,
        description: noteDescription.trim(),
        pinned: isPinned,
      });
      setNoteTitle('');
      setNoteDescription('');
      setIsPinned(false);
      setIsExpanded(false);
    } catch (createError) {
      console.error('Failed to create note', createError);
    } finally {
      setIsSubmitting(false);
    }
  }, [noteTitle, noteDescription, isPinned, onAddNote]);

  useEffect(() => {
    const handleOutsideClick = (mouseEvent) => {
      if (
        editorContainerRef.current &&
        !editorContainerRef.current.contains(mouseEvent.target)
      ) {
        if (noteTitle.trim() || noteDescription.trim()) {
          handleSaveNote();
        } else {
          setIsExpanded(false);
        }
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [noteTitle, noteDescription, handleSaveNote]);

  return (
    <div className="note-editor-wrapper" ref={editorContainerRef}>
      {!isExpanded ? (
        <div
          className="note-editor-collapsed"
          onClick={() => setIsExpanded(true)}
        >
          <span className="placeholder-text">Take a note...</span>
        </div>
      ) : (
        <div className="note-editor-expanded">
          <div className="note-editor-header">
            <input
              type="text"
              className="note-input-title"
              placeholder="Title"
              value={noteTitle}
              onChange={(changeEvent) => setNoteTitle(changeEvent.target.value)}
              autoFocus
              disabled={isSubmitting}
            />
            <button
              type="button"
              className={`btn-icon btn-editor-pin ${isPinned ? 'is-active-pin' : ''}`}
              onClick={() => setIsPinned((previous) => !previous)}
              title={isPinned ? 'Unpin note' : 'Pin note'}
              aria-label="Pin note"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5v6l1 1 1-1v-6h5v-2l-2-2z" />
              </svg>
            </button>
          </div>

          <textarea
            className="note-input-description"
            placeholder="Take a note..."
            value={noteDescription}
            onChange={(changeEvent) => setNoteDescription(changeEvent.target.value)}
            rows={3}
            disabled={isSubmitting}
          />

          <div className="note-editor-footer">
            <button
              type="button"
              className="btn-editor-close"
              onClick={handleSaveNote}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Close'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoteEditor;
