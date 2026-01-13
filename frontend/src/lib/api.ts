// frontend/src/lib/api.ts
import axios from 'axios';

// This points to your NestJS Backend
const API_URL = 'http://localhost:3000';

const api = axios.create({
  baseURL: API_URL,
});

export const fetcher = (url: string) => api.get(url).then((res) => res.data);

// We added ': Promise<any>' here to fix the red error
export const triggerScrape = async (url: string, type: 'CATEGORY' | 'PRODUCT'): Promise<any> => {
  return api.post('/scraper/trigger', { url, type });
};