import api from './client';

export const getAvailabilityList = () => api.get('/availability');
export const updateAvailability = (dayOfWeek, data) => api.patch(`/availability/${dayOfWeek}`, data);
