import api from './api';

export const provisionHr = (data) => api.post('/api/admin/hr-accounts', data);
export const assignManager = (employeeId) => api.post(`/api/hr/employees/${employeeId}/assign-manager`);
export const resendActivation = (employeeId) => api.post(`/api/admin/employees/${employeeId}/resend-activation`);
