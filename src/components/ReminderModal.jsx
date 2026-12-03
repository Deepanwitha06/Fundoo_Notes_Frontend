import React, { useState } from 'react';
import { scheduleNoteReminder } from '../services/reminderService';
import { extractApiErrorMessage } from '../utils/apiClient';
import {
  formatLocalDateTimeValue,
  initializeAudioContext,
  saveScheduledReminder,
} from '../utils/reminderManager';

/**
 * Modal dialog allowing users to pick quick preset offsets or custom
 * future timestamps, scheduling both backend RabbitMQ events and client alerts.
 *
 * @author Deepanwitha
 */
export const ReminderModal = ({ note, onClose, onSuccess }) => {
  const [reminderDateTime, setReminderDateTime] = useState('');
  const [minAllowedDateTime] = useState(() => formatLocalDateTimeValue(new Date()));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  if (!note) return null;

  const applyPresetSeconds = (secondsOffset) => {
    initializeAudioContext();
    const targetDate = new Date(Date.now() + secondsOffset * 1000);
    setReminderDateTime(formatLocalDateTimeValue(targetDate));
    setFormError('');
  };

  const handleReminderSubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    initializeAudioContext();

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
      saveScheduledReminder(note.id, normalizedIsoTime, note.title);

      if (onSuccess) {
        onSuccess(
          `Reminder scheduled for "${note.title || 'Untitled'}" at ${selectedDate.toLocaleTimeString()}`
        );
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
          <button
            type="button"
            className="btn-preset btn-preset-highlight"
            onClick={() => applyPresetSeconds(15)}
            title="Triggers in exactly 15 seconds"
          >
            Test in 15 sec
          </button>
          <button
            type="button"
            className="btn-preset"
            onClick={() => applyPresetSeconds(30)}
            title="Triggers in 30 seconds"
          >
            +30 sec
          </button>
          <button
            type="button"
            className="btn-preset"
            onClick={() => applyPresetSeconds(60)}
            title="Triggers in 1 minute"
          >
            +1 min
          </button>
          <button
            type="button"
            className="btn-preset"
            onClick={() => applyPresetSeconds(4 * 3600)}
          >
            Later today (+4h)
          </button>
          <button
            type="button"
            className="btn-preset"
            onClick={() => applyPresetSeconds(24 * 3600)}
          >
            Tomorrow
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
              min={minAllowedDateTime}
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
