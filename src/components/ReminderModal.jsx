import React, { useState } from 'react';
import { scheduleNoteReminder } from '../services/reminderService';
import { extractApiErrorMessage } from '../utils/apiClient';

const formatLocalDateTimeInput = (dateObj) => {
  const padTwoDigits = (value) => String(value).padStart(2, '0');
  return `${dateObj.getFullYear()}-${padTwoDigits(dateObj.getMonth() + 1)}-${padTwoDigits(
    dateObj.getDate()
  )}T${padTwoDigits(dateObj.getHours())}:${padTwoDigits(dateObj.getMinutes())}:${padTwoDigits(
    dateObj.getSeconds()
  )}`;
};

/**
 * Modal dialog allowing users to pick preset or custom future reminder timestamps.
 *
 * @author Deepanwitha
 */
export const ReminderModal = ({ note, onClose, onSuccess }) => {
  const [reminderDateTime, setReminderDateTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  if (!note) return null;

  const applyPresetHours = (hoursOffset) => {
    const targetDate = new Date(Date.now() + hoursOffset * 3600 * 1000);
    setReminderDateTime(formatLocalDateTimeInput(targetDate));
    setFormError('');
  };

  const handleReminderSubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    if (!reminderDateTime) {
      setFormError('Please select a reminder time');
      return;
    }

    const selectedDate = new Date(reminderDateTime);
    if (selectedDate.getTime() <= Date.now()) {
      setFormError('Reminder time must be in the future');
      return;
    }

    setIsSubmitting(true);
    setFormError('');
    try {
      const normalizedIsoTime =
        reminderDateTime.length === 16 ? `${reminderDateTime}:00` : reminderDateTime;
      await scheduleNoteReminder(note.id, normalizedIsoTime);

      if (onSuccess) {
        onSuccess(`Reminder set for "${note.title || 'Untitled'}"`);
      }
      onClose();
    } catch (scheduleError) {
      setFormError(extractApiErrorMessage(scheduleError, 'Failed to set reminder'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(clickEvent) => clickEvent.stopPropagation()}>
        <div className="modal-header">
          <h3>Set Reminder</h3>
          <button type="button" className="btn-modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <p className="modal-note-title">
          Note: <strong>{note.title || 'Untitled'}</strong>
        </p>

        {formError && <div className="alert-banner alert-error">{formError}</div>}

        <div className="preset-buttons">
          <button type="button" className="btn-preset" onClick={() => applyPresetHours(4)}>
            Later today (+4h)
          </button>
          <button type="button" className="btn-preset" onClick={() => applyPresetHours(24)}>
            Tomorrow
          </button>
          <button type="button" className="btn-preset" onClick={() => applyPresetHours(24 * 7)}>
            Next week
          </button>
        </div>

        <form onSubmit={handleReminderSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="reminderTime">Custom Date & Time</label>
            <input
              id="reminderTime"
              type="datetime-local"
              step="1"
              value={reminderDateTime}
              onChange={(changeEvent) => {
                setReminderDateTime(changeEvent.target.value);
                setFormError('');
              }}
              min={formatLocalDateTimeInput(new Date())}
              disabled={isSubmitting}
              required
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Scheduling...' : 'Save Reminder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReminderModal;
