import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReservations } from '../hooks/useReservations';
import { getAvailability, updateReservation } from '../api/reservations';
import LoadingSpinner from '../components/LoadingSpinner';

const STATUS_COLORS = {
  pending: 'border-l-secondary bg-amber-50/20',
  confirmed: 'border-l-primary bg-blue-50/10',
  completed: 'border-l-success bg-green-50/10 opacity-80',
  cancelled: 'border-l-red-500 bg-red-50/10 opacity-70',
};

const STATUS_LABELS = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  completed: 'Completada',
  cancelled: 'Cancelada',
};

const STATUS_BADGES = {
  pending: 'bg-amber-100 text-secondary border-amber-200',
  confirmed: 'bg-blue-50 text-primary border-blue-100',
  completed: 'bg-green-50 text-success border-green-100',
  cancelled: 'bg-red-50 text-red-500 border-red-100',
};

const STATUS_ICONS = {
  pending: 'hourglass_empty',
  confirmed: 'check_circle',
  completed: 'done_all',
  cancelled: 'close',
};

export default function MyReservationsPage() {
  const { reservations, loading, error, fetchReservations, cancelReservation } = useReservations();
  const [cancelling, setCancelling] = useState(null);
  
  // Modification Modal state
  const [editingRes, setEditingRes] = useState(null);
  const [editDate, setEditDate] = useState('');
  const [editPeople, setEditPeople] = useState(2);
  const [editNotes, setEditNotes] = useState('');
  const [editSlots, setEditSlots] = useState([]);
  const [editSelectedSlot, setEditSelectedSlot] = useState('');
  const [editLoadingSlots, setEditLoadingSlots] = useState(false);
  const [editError, setEditError] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  useEffect(() => { fetchReservations(); }, []);

  // Fetch slots for edit modal
  useEffect(() => {
    if (editingRes && editDate && editPeople) {
      fetchEditSlots();
    }
  }, [editDate, editPeople, editingRes]);

  const fetchEditSlots = async () => {
    setEditLoadingSlots(true);
    setEditSlots([]);
    setEditSelectedSlot('');
    setEditError('');
    try {
      const { data } = await getAvailability(editDate, editPeople, editingRes.id);
      setEditSlots(data.availableSlots || []);
      
      // If same date as current, try to highlight current time if it's in the list
      const currentResDateStr = new Date(editingRes.reservationDate);
      const currentDateStr = currentResDateStr.toISOString().split('T')[0];
      const currentTimeStr = currentResDateStr.toTimeString().slice(0, 5);
      
      if (editDate === currentDateStr) {
        setEditSelectedSlot(currentTimeStr);
      }
    } catch (err) {
      setEditError('Error al consultar horarios disponibles');
    } finally {
      setEditLoadingSlots(false);
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('¿Seguro que deseas cancelar esta reserva?')) return;
    setCancelling(id);
    try {
      await cancelReservation(id);
      fetchReservations();
    } catch (err) {
      alert(err.response?.data?.error || 'Error al cancelar');
    } finally {
      setCancelling(null);
    }
  };

  const openEditModal = (res) => {
    setEditingRes(res);
    const dateStr = new Date(res.reservationDate).toISOString().split('T')[0];
    setEditDate(dateStr);
    setEditPeople(res.numberOfPeople);
    setEditNotes(res.notes || '');
    setEditError('');
  };

  const handleSaveEdit = async () => {
    if (!editSelectedSlot) {
      setEditError('Por favor selecciona un horario disponible');
      return;
    }
    setEditSaving(true);
    setEditError('');
    try {
      const dateTime = `${editDate}T${editSelectedSlot}:00`;
      await updateReservation(editingRes.id, {
        reservationDate: dateTime,
        numberOfPeople: editPeople,
        notes: editNotes,
      });
      setEditingRes(null);
      fetchReservations();
    } catch (err) {
      setEditError(err.response?.data?.error || 'Error al modificar reserva');
    } finally {
      setEditSaving(false);
    }
  };

  if (loading) return <div className="py-20 flex justify-center"><LoadingSpinner /></div>;

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="banner-primary noise-overlay text-white py-12 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 -translate-y-1/3 translate-x-1/4 opacity-[0.06] pointer-events-none">
          <span className="material-symbols-outlined text-[220px]" style={{ fontVariationSettings: "'wght' 100" }}>waves</span>
        </div>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-1">Mis Reservas</h1>
            <p className="text-white/70 text-lg">Gestiona todas tus reservas y visitas</p>
          </div>
          <Link
            to="/book"
            className="border-2 border-white text-white hover:bg-white hover:text-primary transition-all duration-200 rounded-full px-6 py-2.5 font-bold flex items-center gap-2 shadow-sm text-sm active:scale-95"
          >
            <span className="material-symbols-outlined text-base">add</span>
            Nueva Reserva
          </Link>
        </div>
      </header>

      {/* Main List */}
      <main className="max-w-4xl mx-auto py-12 px-6">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl mb-6 flex items-center gap-2 text-sm">
            <span className="material-symbols-outlined">warning</span>
            <span>{error}</span>
          </div>
        )}

        {reservations.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm">
            <div className="w-16 h-16 bg-slate-50 border rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
              <span className="material-symbols-outlined text-4xl">calendar_today</span>
            </div>
            <h3 className="text-2xl font-display font-bold mb-2 text-slate-700">Sin reservas aún</h3>
            <p className="text-slate-400 mb-8 max-w-[280px] mx-auto text-sm">Organiza tu momento ideal en Surfer Grill Pradomar.</p>
            <Link
              to="/book"
              className="bg-primary hover:bg-[#086a8a] text-white px-8 py-3 rounded-full hover:bg-blue-600 transition font-bold shadow-md active:scale-95 inline-flex items-center gap-1.5 text-sm"
            >
              <span className="material-symbols-outlined">restaurant_menu</span>
              Reservar Mesa Ahora
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {reservations.map((r) => (
              <div
                key={r.id}
                className={`bg-white rounded-2xl border-l-4 ${STATUS_COLORS[r.status] || 'border-l-slate-300'} border-slate-200 border shadow-sm overflow-hidden flex flex-col md:flex-row transition-all duration-300`}
              >
                <div className="p-6 flex-grow">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-display font-bold text-slate-800">
                      Reserva #{r.id}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 border ${STATUS_BADGES[r.status]}`}>
                      <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                        {STATUS_ICONS[r.status]}
                      </span>
                      {STATUS_LABELS[r.status] || r.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5 text-sm">
                    <div className="flex items-center gap-2 text-slate-600">
                      <span className="material-symbols-outlined text-slate-400 text-lg">calendar_month</span>
                      <span className="capitalize font-medium">
                        {new Date(r.reservationDate).toLocaleDateString('es-CO', {
                          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <span className="material-symbols-outlined text-slate-400 text-lg">schedule</span>
                      <span className="font-medium">
                        {new Date(r.reservationDate).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })} hs
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <span className="material-symbols-outlined text-slate-400 text-lg">group</span>
                      <span className="font-semibold text-slate-800">{r.numberOfPeople} persona{r.numberOfPeople > 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <span className="material-symbols-outlined text-slate-400 text-lg">deck</span>
                      <span className="font-medium">
                        {r.table ? `Mesa #${r.table.tableNumber} (${r.table.location === 'terraza' ? 'Terraza al Mar' : 'Interior Salón'})` : 'Mesa asignada'}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-slate-50 pt-4 flex flex-col gap-1.5 text-xs text-slate-500">
                    <p className="font-medium text-slate-600">Cliente: {r.clientName} | {r.clientEmail}</p>
                    {r.notes && (
                      <p className="italic text-slate-500 mt-1 flex items-start gap-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <span className="material-symbols-outlined text-sm text-slate-400">notes</span>
                        "{r.notes}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50/50 p-6 border-t md:border-t-0 md:border-l border-slate-100 flex flex-row md:flex-col justify-end gap-2.5 md:w-48 shrink-0 items-center">
                  {r.status === 'pending' && (
                    <button
                      onClick={() => openEditModal(r)}
                      className="w-full border-2 border-primary text-primary hover:bg-primary/5 rounded-full py-2 font-bold transition-all text-xs text-center active:scale-95"
                    >
                      Modificar
                    </button>
                  )}
                  {['pending', 'confirmed'].includes(r.status) && (
                    <button
                      onClick={() => handleCancel(r.id)}
                      disabled={cancelling === r.id}
                      className="w-full border-2 border-red-200 text-red-500 hover:bg-red-50 rounded-full py-2 font-bold transition-all text-xs text-center disabled:opacity-50 active:scale-95"
                    >
                      {cancelling === r.id ? 'Cancelando...' : 'Cancelar'}
                    </button>
                  )}
                  {r.status === 'completed' && (
                    <Link
                      to="/book"
                      className="w-full border-2 border-success text-success hover:bg-green-50 rounded-full py-2 font-bold transition-all text-xs text-center active:scale-95 block"
                    >
                      Reservar de nuevo
                    </Link>
                  )}
                  {r.status === 'cancelled' && (
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider select-none">Sin acciones</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ── LIVE BOOKING MODIFICATION MODAL ───────────────── */}
      {editingRes && (
        <div className="fixed inset-0 bg-[#0F172A]/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto border border-slate-100 reveal reveal-visible">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-primary text-white rounded-t-3xl">
              <h2 className="font-display font-bold text-2xl flex items-center gap-2">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>edit_calendar</span>
                Modificar Reserva #{editingRes.id}
              </h2>
              <button
                onClick={() => setEditingRes(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors text-white font-bold"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              
              {/* Personas Counter */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1">
                    <span className="material-symbols-outlined text-primary text-base">group</span>
                    Invitados *
                  </h3>
                  <p className="text-xs text-slate-400">Capacidad máxima: 15 personas</p>
                </div>
                <div className="flex items-center">
                  <button
                    onClick={() => setEditPeople(prev => Math.max(1, prev - 1))}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 w-10 h-10 rounded-l-xl border border-slate-200 border-r-0 flex items-center justify-center transition-colors active:scale-95"
                  >
                    -
                  </button>
                  <input
                    value={editPeople}
                    readOnly
                    className="w-16 text-center border-slate-200 h-10 border-l-0 border-r-0 font-bold text-slate-800 text-sm select-none"
                    type="number"
                  />
                  <button
                    onClick={() => setEditPeople(prev => Math.min(15, prev + 1))}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 w-10 h-10 rounded-r-xl border border-slate-200 border-l-0 flex items-center justify-center transition-colors active:scale-95"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Date Input */}
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5 flex items-center gap-1">
                  <span className="material-symbols-outlined text-primary text-base">calendar_today</span>
                  Fecha de Reserva *
                </label>
                <input
                  type="date"
                  min={today}
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full rounded-xl border-slate-200 focus:border-primary focus:ring-primary px-4 py-2.5 transition text-sm text-slate-700"
                />
              </div>

              {/* Notes Input */}
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5 flex items-center gap-1">
                  <span className="material-symbols-outlined text-primary text-base">notes</span>
                  Observaciones
                </label>
                <textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Ej: Aniversario, mesa en terraza directo a la playa..."
                  rows="2"
                  className="w-full rounded-xl border-slate-200 focus:border-primary focus:ring-primary px-4 py-2.5 transition text-sm text-slate-700 resize-none"
                />
              </div>

              {/* Slot Selector */}
              <div className="pt-4 border-t border-slate-100">
                <h3 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-1">
                  <span className="material-symbols-outlined text-primary text-base">schedule</span>
                  Horarios Disponibles
                </h3>
                
                {editLoadingSlots ? (
                  <div className="py-8 flex flex-col items-center justify-center gap-2">
                    <LoadingSpinner />
                    <p className="text-[10px] text-slate-400">Verificando mesas libres en tiempo real...</p>
                  </div>
                ) : editSlots.length > 0 ? (
                  <div className="grid grid-cols-4 gap-2">
                    {editSlots.map(slot => {
                      const isSelected = editSelectedSlot === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          onClick={() => setEditSelectedSlot(slot.time)}
                          className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                            isSelected
                              ? 'bg-primary text-white border-primary shadow-sm'
                              : 'border-slate-200 text-slate-700 hover:border-primary hover:bg-primary/5'
                          }`}
                        >
                          {slot.time}
                          <span className="block text-[8px] opacity-70 font-normal mt-0.5">
                            {slot.availableTables} mesa{slot.availableTables !== 1 ? 's' : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 bg-slate-50 py-4 px-2 rounded-xl text-center border border-dashed">
                    No hay mesas disponibles para {editPeople} personas en esta fecha.
                  </p>
                )}
              </div>

              {/* Alerts and errors */}
              {editError && (
                <div className="p-3 bg-red-50 border border-red-150 text-red-600 rounded-xl text-xs flex items-center gap-2 animate-fade-in">
                  <span className="material-symbols-outlined text-base">warning</span>
                  <span>{editError}</span>
                </div>
              )}

              {editSelectedSlot && (
                <div className="p-2.5 bg-amber-50 border border-amber-100 rounded-xl text-[11px] text-amber-800 flex items-center gap-2 animate-fade-in">
                  <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>info</span>
                  <span>
                    Confirmando mesa para {editPeople} personas el {new Date(editDate + 'T00:00:00').toLocaleDateString('es-CO', { month: 'long', day: 'numeric' })} a las {editSelectedSlot}.
                  </span>
                </div>
              )}

            </div>

            {/* Modal Actions */}
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3 rounded-b-3xl">
              <button
                type="button"
                onClick={() => setEditingRes(null)}
                className="w-1/2 border border-slate-200 hover:bg-slate-100 text-slate-600 font-bold py-3 rounded-full transition-colors text-xs text-center"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={editSaving || !editSelectedSlot}
                onClick={handleSaveEdit}
                className="w-1/2 bg-primary hover:bg-[#086a8a] text-white font-bold py-3 rounded-full transition-all text-xs text-center flex items-center justify-center gap-1 shadow disabled:opacity-40 disabled:pointer-events-none active:scale-95"
              >
                {editSaving ? <LoadingSpinner /> : (
                  <>
                    <span className="material-symbols-outlined text-sm">save</span>
                    Guardar Cambios
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
