import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ⚠️ Change this to your deployed backend URL for production
// For local testing with Expo Go on physical device, use your PC's LAN IP
// e.g., 'http://192.168.1.100:5000'
// ⚠️ Production Render Backend
const API_BASE = 'https://iron-temple-gym.onrender.com';
// For local testing: 'http://localhost:5001' or your LAN IP

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Auto-attach JWT
api.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('amgym_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {}
  return config;
});

export { API_BASE };
export default api;
