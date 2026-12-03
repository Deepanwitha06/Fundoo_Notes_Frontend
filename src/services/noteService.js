import apiClient from '../utils/apiClient';

/**
 * Notes API service and client-side search filtering helpers.
 *
 * @author Deepanwitha
 */

export const fetchAllNotes = async () => {
  const httpResponse = await apiClient.get('/api/notes');
  return httpResponse.data;
};

export const createNoteRecord = async (notePayload) => {
  const httpResponse = await apiClient.post('/api/notes', notePayload);
  return httpResponse.data;
};

export const toggleNotePin = async (noteId) => {
  const httpResponse = await apiClient.patch(`/api/notes/${noteId}/pin`);
  return httpResponse.data;
};

export const toggleNoteArchive = async (noteId) => {
  const httpResponse = await apiClient.patch(`/api/notes/${noteId}/archive`);
  return httpResponse.data;
};

export const toggleNoteTrash = async (noteId) => {
  const httpResponse = await apiClient.patch(`/api/notes/${noteId}/trash`);
  return httpResponse.data;
};

/**
 * Filters a list of notes by case-insensitive title or description match.
 *
 * @param {Array} notesList    list of note objects
 * @param {string} searchQuery user-entered search text
 * @returns {Array} filtered notes matching the query
 */
export const filterNotesByQuery = (notesList, searchQuery) => {
  const normalizedQuery = (searchQuery || '').trim().toLowerCase();
  if (!normalizedQuery) {
    return notesList;
  }

  return notesList.filter(
    (noteItem) =>
      (noteItem.title && noteItem.title.toLowerCase().includes(normalizedQuery)) ||
      (noteItem.description && noteItem.description.toLowerCase().includes(normalizedQuery))
  );
};
