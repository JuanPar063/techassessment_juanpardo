import api from './client';

export const getAvailability = (date, people, excludeReservationId = null) =>
  api.get('/reservations/availability', { params: { date, people, excludeReservationId } });

export const createReservation = (data) => api.post('/reservations', data);

export const getReservations = (params) => api.get('/reservations', { params });

export const getReservationById = (id) => api.get(`/reservations/${id}`);

export const updateReservation = (id, data) => api.patch(`/reservations/${id}`, data);

export const cancelReservation = (id) => api.delete(`/reservations/${id}`);
