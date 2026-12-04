
import api from './api';

export const ListEmployees = () => api.get('/api/employees');
export const getDirectReports = () => api.get('/api/employees/direct-reports');
export const getEmployee = (id) => api.get(`/api/employees/${id}`);
export const getMyProfile = () => api.get('/api/employees/me');
export const updateMyProfile = (data) => api.put('/api/employees/me', data);
export const createEmployee = (data) => api.post('/api/employees', data);
export const updateEmployee = (id, data) => api.put(`/api/employees/${id}`, data);
export const getEligibleManagers = () => api.get('/api/employees/managers');
export const assignReportingManager = (id, managerEmployeeId) =>
  api.put(`/api/employees/${id}/manager`, { managerEmployeeId: managerEmployeeId || null });
export const deleteEmployee = (id) => api.delete(`/api/employees/${id}`);

export const getEmployeeProjects = (employeeId) =>
  api.get(`/api/employees/${employeeId}/projects`);

export const getEmployeeLeaves = (employeeId) =>
  api.get(`/api/employees/${employeeId}/leaves`);

export const getEmployeeMeetings = (employeeId) =>
  api.get(`/api/employees/${employeeId}/meetings`);

export const getEmployeeOrganizedMeetings = (employeeId) =>
  api.get(`/api/employees/${employeeId}/organized-meetings`);
