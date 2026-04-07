import axios from 'axios';

const API_BASE_URL =
  (process.env.NEXT_PUBLIC_AI_API_URL || 'http://localhost:5000/api/ai').replace(/\/$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

const unwrap = async (request) => {
  const { data } = await request;
  return data;
};

export const predictDemand = (payload) => unwrap(api.post('/predict-demand', payload));

export const recommendPrice = (payload) => unwrap(api.post('/recommend-price', payload));

export const getPredictions = ({ page = 1, limit = 10, type } = {}) =>
  unwrap(
    api.get('/predictions', {
      params: {
        page,
        limit,
        ...(type && type !== 'all' ? { type } : {})
      }
    })
  );

export default api;
