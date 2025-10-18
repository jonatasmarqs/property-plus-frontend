import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getApiUrl = () => {
  // Try to get from environment variable
  const envUrl = Constants.expoConfig?.extra?.apiUrl || process.env.EXPO_PUBLIC_API_URL;
  
  if (envUrl) {
    return envUrl;
  }
  
  // Fallback to localhost with platform-specific handling
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000/api/v1';
  }
  
  return 'http://localhost:3000/api/v1';
};

const api = axios.create({
  baseURL: getApiUrl(),
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Token will be added by auth store when needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      console.log('Unauthorized access - token may be expired');
    }
    return Promise.reject(error);
  }
);

export default api;

// API methods
export const authAPI = {
  login: (email: string, password: string) => 
    api.post('/auth/login', { email, password }),
  
  register: (data: { name: string; email: string; password: string; cpf?: string }) =>
    api.post('/auth/register', data),
  
  me: (token: string) =>
    api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } }),
};

export const propertiesAPI = {
  list: (params?: { page?: number; limit?: number; municipio?: string }) =>
    api.get('/properties', { params }),
  
  getOne: (id: string) =>
    api.get(`/properties/${id}`),
  
  create: (data: any) =>
    api.post('/properties', data),
  
  update: (id: string, data: any) =>
    api.put(`/properties/${id}`, data),
  
  delete: (id: string) =>
    api.delete(`/properties/${id}`),
};

