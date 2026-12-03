import apiClient from '../utils/apiClient';

/**
 * Spring Batch and Excel bulk-import API service.
 *
 * @author Deepanwitha
 */

export const importNotesFromExcel = async (excelFile) => {
  const multipartBody = new FormData();
  multipartBody.append('file', excelFile);

  const httpResponse = await apiClient.post('/api/batch/import/notes', multipartBody, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return httpResponse.data;
};

export const triggerBatchProcessingJob = async () => {
  const httpResponse = await apiClient.post('/api/batch/run');
  return httpResponse.data;
};
