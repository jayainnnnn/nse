import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Portfolio APIs
export const getPortfolio = async () => {
  const response = await api.get('/portfolio');
  return response.data;
};

export const getPortfolioStats = async () => {
  const response = await api.get('/portfolio/stats');
  return response.data;
};

// Trade APIs
export const getTrades = async () => {
  const response = await api.get('/trades');
  return response.data;
};

export const toggleTrade = async (id) => {
  const response = await api.patch(`/trades/${id}/toggle`);
  return response.data;
};

export const updateTrade = async (id, data) => {
  const response = await api.put(`/trades/${id}`, data);
  return response.data;
};

// Upload APIs
export const uploadFile = async (file, fileType) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('fileType', fileType);
  
  const response = await api.post('/upload/file', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export default api;
