
import api from './api';

/** Apply for leave (employee action) */
export const applyLeave = (data) => api.post('/api/leaves', data);

/** All leaves — admin-only */
export const getAllLeaves = () => api.get('/api/leaves');


export const getMyReviewQueue = () => api.get('/api/leaves/pending/my-queue');

export const getLeaveById = (id) => api.get(`/api/leaves/${id}`);

/** Approve a PENDING leave (Manager/HR/Admin only, cannot approve own) */
export const approveLeave = (id) => api.put(`/api/leaves/${id}/approve`);

/** Reject a PENDING leave (Manager/HR/Admin only, cannot reject own) */
export const rejectLeave = (id) => api.put(`/api/leaves/${id}/reject`);

/** Employee cancels their own PENDING leave */
export const cancelLeave = (id, employeeId) =>
  api.put(`/api/leaves/${id}/cancel`, null, { params: { employeeId } });
