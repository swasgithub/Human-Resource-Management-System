
import api from './api';

export const getAllAttendances = () => api.get('/api/attendances');
export const getAttendanceById = (id) => api.get(`/api/attendances/${id}`);
export const createAttendance = (data) => api.post('/api/attendances', data);
export const updateAttendance = (id, data) => api.put(`/api/attendances/${id}`, data);
export const deleteAttendance = (id) => api.delete(`/api/attendances/${id}`);
export const getAttendanceByEmployee = (employeeId) =>
  api.get(`/api/attendances/employee/${employeeId}`);
