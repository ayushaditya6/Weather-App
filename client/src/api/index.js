import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    timeout: 15000,
});

// Request interceptor - attach token
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor - handle auth errors
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth
export const authAPI = {
    register: (data) => API.post('/auth/register', data),
    login: (data) => API.post('/auth/login', data),
    me: () => API.get('/auth/me'),
    updatePreferences: (data) => API.put('/auth/preferences', data),
};

// Weather
export const weatherAPI = {
    search: (q) => API.get(`/weather/search?q=${encodeURIComponent(q)}`),
    current: (lat, lon, units = 'metric') => API.get(`/weather/current?lat=${lat}&lon=${lon}&units=${units}`),
    forecast: (lat, lon, units = 'metric') => API.get(`/weather/forecast?lat=${lat}&lon=${lon}&units=${units}`),
    dashboard: () => API.get('/weather/dashboard'),
};

// Cities
export const citiesAPI = {
    getAll: () => API.get('/cities'),
    add: (city) => API.post('/cities', city),
    remove: (id) => API.delete(`/cities/${id}`),
    toggleFavorite: (id) => API.patch(`/cities/${id}/favorite`),
};

// AI
export const aiAPI = {
    chat: (message, weatherContext) => API.post('/ai/chat', { message, weatherContext }),
    clearHistory: () => API.delete('/ai/history'),
    insights: (cityName, weather) => API.post('/ai/insights', { cityName, weather }),
};

export default API;
