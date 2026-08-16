import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: {
    'Accept': 'application/json',
  },
});

export const checkHealth = async () => {
  const res = await api.get('/health');
  return res.data;
};

export const uploadAudioFile = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const res = await api.post('/audio/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    },
  });
  return res.data;
};

export const analyzeAudio = async (audioId) => {
  const res = await api.post(`/audio/${audioId}/analyze`);
  return res.data;
};

export const getAnalysis = async (audioId) => {
  const res = await api.get(`/analysis/${audioId}`);
  return res.data;
};

export const getTranscript = async (audioId) => {
  const res = await api.get(`/transcript/${audioId}`);
  return res.data;
};

export const getSessions = async (skip = 0, limit = 50) => {
  const res = await api.get(`/sessions?skip=${skip}&limit=${limit}`);
  return res.data;
};

export const getSessionDetails = async (sessionId) => {
  const res = await api.get(`/sessions/${sessionId}`);
  return res.data;
};

export const deleteAudio = async (audioId) => {
  const res = await api.delete(`/audio/${audioId}`);
  return res.data;
};

export default api;
