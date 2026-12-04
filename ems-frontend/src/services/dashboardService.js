/** Dashboard service — GET /api/dashboard (role-aware response from backend) */
import api from './api';

export const getDashboard = () => api.get('/api/dashboard');
