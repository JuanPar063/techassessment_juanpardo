import api from './client';

export const getTables = () => api.get('/tables');
export const createTable = (data) => api.post('/tables', data);
export const updateTable = (id, data) => api.patch(`/tables/${id}`, data);
export const deleteTable = (id) => api.delete(`/tables/${id}`);
