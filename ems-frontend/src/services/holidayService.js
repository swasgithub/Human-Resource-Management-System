
import api from './api';

export const getAllHolidays = () => api.get('/api/holidays');
export const getHolidayById = (id) => api.get(`/api/holidays/${id}`);
export const getHolidaysByYear = (year) => api.get(`/api/holidays/year/${year}`);
export const getHolidaysByRange = (startDate, endDate) =>
  api.get('/api/holidays/range', { params: { startDate, endDate } });
export const getOptionalHolidays = () => api.get('/api/holidays/optional');
export const getHolidaysByType = (type) => api.get(`/api/holidays/type/${type}`);
export const createHoliday = (data) => api.post('/api/holidays', data);
export const updateHoliday = (id, data) => api.put(`/api/holidays/${id}`, data);
export const deleteHoliday = (id) => api.delete(`/api/holidays/${id}`);
