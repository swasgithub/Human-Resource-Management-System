
import api from './api';

export const getAllMeetings = () => api.get('/api/meetings');
export const getMyMeetings = () => api.get('/api/meetings/mine');
export const getMeetingById = (id) => api.get(`/api/meetings/${id}`);


export const createMeeting = (data) => api.post('/api/meetings', data);

export const updateMeeting = (id, data) => api.put(`/api/meetings/${id}`, data);
export const deleteMeeting = (id) => api.delete(`/api/meetings/${id}`);
export const getMeetingsByDate = (date) => api.get(`/api/meetings/date/${date}`);
export const getMeetingsByStatus = (status) => api.get(`/api/meetings/status/${status}`);
export const getMeetingsByRange = (startDate, endDate) =>
  api.get('/api/meetings/range', { params: { startDate, endDate } });
export const completeMeeting = (id) => api.put(`/api/meetings/${id}/complete`);
export const cancelMeeting = (id) => api.put(`/api/meetings/${id}/cancel`);


export const getInvitableEmployees = () => api.get('/api/meetings/invitable-employees');

// Participants
export const getMeetingParticipants = (meetingId) =>
  api.get(`/api/meetings/${meetingId}/participants`);
export const addParticipant = (meetingId, employeeId, data = {}) =>
  api.post(`/api/meetings/${meetingId}/participants/${employeeId}`, data);
export const removeParticipant = (meetingId, employeeId) =>
  api.delete(`/api/meetings/${meetingId}/participants/${employeeId}`);
export const updateParticipantStatus = (meetingId, employeeId, data) =>
  api.put(`/api/meetings/${meetingId}/participants/${employeeId}/status`, data);
