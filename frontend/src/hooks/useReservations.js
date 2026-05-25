import { useState, useCallback } from 'react';
import * as reservationsApi from '../api/reservations';

export function useReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchReservations = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await reservationsApi.getReservations(params);
      setReservations(data.data || []);
      return data;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar reservas');
    } finally {
      setLoading(false);
    }
  }, []);

  const createReservation = useCallback(async (reservationData) => {
    const { data } = await reservationsApi.createReservation(reservationData);
    return data;
  }, []);

  const updateReservation = useCallback(async (id, updates) => {
    const { data } = await reservationsApi.updateReservation(id, updates);
    return data;
  }, []);

  const cancelReservation = useCallback(async (id) => {
    const { data } = await reservationsApi.cancelReservation(id);
    await fetchReservations();
    return data;
  }, [fetchReservations]);

  return { reservations, loading, error, fetchReservations, createReservation, updateReservation, cancelReservation };
}
