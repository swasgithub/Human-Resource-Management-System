import api from './api';

export const getProjects = () => api.get('/api/projects');
export const createProject = (project) => api.post('/api/projects', project);
export const updateProject = (id, project) => api.put(`/api/projects/${id}`, project);
export const deleteProject = (id) => api.delete(`/api/projects/${id}`);
export const getProjectEmployees = (id) => api.get(`/api/projects/${id}/employees`);
export const assignProjectEmployee = (projectId, employeeId, assignment) =>
  api.post(`/api/projects/${projectId}/employees/${employeeId}`, assignment);
export const removeProjectEmployee = (projectId, employeeId) =>
  api.delete(`/api/projects/${projectId}/employees/${employeeId}`);
