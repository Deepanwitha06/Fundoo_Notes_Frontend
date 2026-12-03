import apiClient from '../utils/apiClient';

/**
 * Reminder scheduling API service dispatching note reminder requests to RabbitMQ.
 *
 * @author Deepanwitha
 */

export const scheduleNoteReminder = async (noteId, reminderTime) => {
  const httpResponse = await apiClient.post('/api/reminders', {
    noteId,
    reminderTime,
  });
  return httpResponse.data;
};
