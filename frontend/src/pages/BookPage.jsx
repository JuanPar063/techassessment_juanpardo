import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { getAvailability, createReservation } from '../api/reservations';
import LoadingSpinner from '../components/LoadingSpinner';

const today = new Date().toISOString().split('T')[0];

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('reveal-visible'); observer.unobserve(e.target); } }),
      { threshold: 0.1 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

export default function BookPage() {
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState('');

  useReveal();

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: { numberOfPeople: 2, date: today },
  });

  const watchDate = watch('date');
  const watchPeople = watch('numberOfPeople');

  // Trigger search of slots automatically when date or people changes
  useEffect(() => {
    if (watchDate && watchPeople) {
      fetchSlots();
    }
  }, [watchDate, watchPeople]);

  const fetchSlots = async () => {
    if (!watchDate || !watchPeople) return;
    setLoadingSlots(true);
    setSlots([]);
    setSelectedSlot('');
    setError('');
    try {
      const { data } = await getAvailability(watchDate, watchPeople);
      setSlots(data.availableSlots || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al consultar disponibilidad');
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const adjustPeople = (amount) => {
    const newVal = Math.min(15, Math.max(1, parseInt(watchPeople || 2) + amount));
    setValue('numberOfPeople', newVal);
  };

  const onSubmit = async (data) => {
    if (!selectedSlot) {
      setError('Por favor, selecciona un horario de reserva disponible en la columna derecha');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const dateTime = `${data.date}T${selectedSlot}:00`;
      const { data: result } = await createReservation({
        clientName: data.clientName,
        clientEmail: data.clientEmail,
        clientPhone: data.clientPhone,
        reservationDate: dateTime,
        numberOfPeople: parseInt(data.numberOfPeople),
        notes: data.notes || '',
      });
      setSuccess(result.reservation);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear la reserva');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-6 text-center">
        <div className="bg-success text-white rounded-3xl p-8 mb-8 flex flex-col md:flex-row items-center justify-between text-left shadow-lg reveal reveal-visible">
          <div className="flex items-center gap-4 mb-4 md:mb-0">
            <div className="bg-white/20 p-3 rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            </div>
            <div>
              <h2 className="font-display font-bold text-2xl mb-1 text-white">¡Reserva Confirmada exitosamente!</h2>
              <p className="text-white/90 text-sm font-medium">
                Reserva #{success.id} • {success.clientName}
              </p>
            </div>
          </div>
          <Link
            to="/my-reservations"
            className="bg-white/20 hover:bg-white/30 text-white rounded-full px-6 py-2.5 font-bold transition-all text-sm shrink-0 whitespace-nowrap active:scale-95"
          >
            Ver mis reservas →
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 text-left max-w-xl mx-auto reveal reveal-visible">
          <h3 className="font-display font-bold text-2xl text-slate-800 mb-6 pb-4 border-b flex items-center gap-2">
            <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>confirmation_number</span>
            Detalle de Acceso
          </h3>
          
          <div className="space-y-4 text-sm text-slate-700">
            <div className="flex justify-between py-2 border-b border-slate-50">
              <span className="text-slate-400 font-medium flex items-center gap-1"><span className="material-symbols-outlined text-sm">calendar_month</span> Fecha</span>
              <span className="font-bold text-slate-800">
                {new Date(success.reservationDate).toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-50">
              <span className="text-slate-400 font-medium flex items-center gap-1"><span className="material-symbols-outlined text-sm">schedule</span> Hora</span>
              <span className="font-bold text-slate-800">
                {new Date(success.reservationDate).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-50">
              <span className="text-slate-400 font-medium flex items-center gap-1"><span className="material-symbols-outlined text-sm">group</span> Invitados</span>
              <span className="font-bold text-slate-800">{success.numberOfPeople} personas</span>
            </div>
            {success.table && (
              <div className="flex justify-between py-2 border-b border-slate-50">
                <span className="text-slate-400 font-medium flex items-center gap-1"><span className="material-symbols-outlined text-sm">deck</span> Ubicación Mesa</span>
                <span className="font-bold text-primary">Mesa #{success.table.tableNumber} ({success.table.location === 'terraza' ? 'Terraza al Mar' : 'Interior Salón'})</span>
              </div>
            )}
            <div className="flex justify-between py-2">
              <span className="text-slate-400 font-medium flex items-center gap-1"><span className="material-symbols-outlined text-sm">info</span> Estado de Reserva</span>
              <span className="text-orange-500 font-extrabold uppercase tracking-wide flex items-center gap-1">
                <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>hourglass_empty</span> Pendiente
              </span>
            </div>
          </div>

          <button
            onClick={() => setSuccess(null)}
            className="mt-8 w-full bg-primary hover:bg-[#086a8a] text-white py-3 rounded-full font-bold shadow-md transition-all active:scale-98"
          >
            Hacer Otra Reserva
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      {/* Page Header */}
      <header className="banner-primary noise-overlay py-12 px-6 flex flex-col justify-center items-start min-h-[160px] relative overflow-hidden">
        <div className="absolute right-0 top-0 -translate-y-1/4 translate-x-1/4 opacity-[0.06] pointer-events-none">
          <span className="material-symbols-outlined text-[200px]" style={{ fontVariationSettings: "'wght' 100" }}>waves</span>
        </div>
        <div className="max-w-7xl mx-auto w-full">
          <div className="text-white/70 text-sm mb-2 font-medium">Inicio / <span className="text-white">Reservar</span></div>
          <h1 className="font-display text-4xl md:text-5xl text-white font-extrabold mb-1">Haz tu Reserva</h1>
          <p className="text-white/80 text-lg">Elige tus datos, fecha, invitados y tu mesa te estará esperando</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col lg:flex-row gap-8">
          
          {/* Left Column: Tu Información */}
          <div className="w-full lg:w-[55%] bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8 reveal">
            {/* Section 1 */}
            <div>
              <h2 className="font-display font-bold text-2xl flex items-center gap-2 mb-6 text-slate-800">
                <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>person</span>
                Datos Personales
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre completo *</label>
                  <input
                    {...register('clientName', { required: 'Nombre completo es requerido' })}
                    className="w-full rounded-xl border-slate-200 focus:border-primary focus:ring-primary px-4 py-2.5 transition text-sm"
                    placeholder="Juan Surfer"
                    type="text"
                  />
                  {errors.clientName && <p className="text-red-500 text-xs mt-1">{errors.clientName.message}</p>}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Email *</label>
                    <input
                      {...register('clientEmail', {
                        required: 'Email es requerido',
                        pattern: { value: /^\S+@\S+\.\S+$/, message: 'Email inválido' },
                      })}
                      className="w-full rounded-xl border-slate-200 focus:border-primary focus:ring-primary px-4 py-2.5 transition text-sm"
                      placeholder="juan@email.com"
                      type="email"
                    />
                    {errors.clientEmail && <p className="text-red-500 text-xs mt-1">{errors.clientEmail.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Teléfono *</label>
                    <input
                      {...register('clientPhone', { required: 'Teléfono es requerido' })}
                      className="w-full rounded-xl border-slate-200 focus:border-primary focus:ring-primary px-4 py-2.5 transition text-sm"
                      placeholder="300 123 4567"
                      type="tel"
                    />
                    {errors.clientPhone && <p className="text-red-500 text-xs mt-1">{errors.clientPhone.message}</p>}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Notas especiales (opcional)</label>
                  <textarea
                    {...register('notes')}
                    className="w-full rounded-xl border-slate-200 focus:border-primary focus:ring-primary px-4 py-2.5 transition text-sm resize-none"
                    placeholder="Celebraciones especiales, alergias, preferencias de mesa en terraza..."
                    rows="3"
                  />
                </div>
              </div>
            </div>

            {/* Section 2 */}
            <div className="pt-6 border-t border-slate-100">
              <h2 className="font-display font-bold text-2xl flex items-center gap-2 mb-6 text-slate-800">
                <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>calendar_month</span>
                Fecha y Personas
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Fecha de reserva *</label>
                  <input
                    {...register('date', { required: 'Fecha de reserva es requerida' })}
                    className="w-full rounded-xl border-slate-200 focus:border-primary focus:ring-primary px-4 py-2.5 transition text-sm"
                    type="date"
                    min={today}
                  />
                  {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Número de personas *</label>
                  <div className="flex items-center w-full">
                    <button
                      onClick={() => adjustPeople(-1)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 w-12 h-[46px] rounded-l-xl border border-slate-200 border-r-0 flex items-center justify-center transition-colors active:scale-95"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-base">remove</span>
                    </button>
                    <input
                      {...register('numberOfPeople', { required: true })}
                      className="w-full text-center border-slate-200 focus:border-primary focus:ring-primary h-[46px] border-l-0 border-r-0 font-bold text-slate-800 select-none pointer-events-none"
                      max="15"
                      min="1"
                      readOnly
                      type="number"
                    />
                    <button
                      onClick={() => adjustPeople(1)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 w-12 h-[46px] rounded-r-xl border border-slate-200 border-l-0 flex items-center justify-center transition-colors active:scale-95"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-base">add</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Horarios Disponibles */}
          <div className="w-full lg:w-[45%] bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col justify-between reveal">
            <div>
              <h2 className="font-display font-bold text-2xl flex items-center gap-2 mb-4 text-slate-800">
                <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>schedule</span>
                Selecciona tu Horario
              </h2>
              
              {watchDate && watchPeople && (
                <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-xs font-bold mb-6">
                  <span className="material-symbols-outlined text-sm">event_available</span>
                  {new Date(watchDate + 'T00:00:00').toLocaleDateString('es-CO', { month: 'short', day: 'numeric' })} · {watchPeople} persona{watchPeople > 1 ? 's' : ''}
                </div>
              )}

              {loadingSlots ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3">
                  <LoadingSpinner />
                  <p className="text-xs text-slate-400">Consultando mesas libres...</p>
                </div>
              ) : slots.length > 0 ? (
                <div className="grid grid-cols-3 gap-3 mb-6">
                  {slots.map((slot) => {
                    const isSelected = selectedSlot === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => setSelectedSlot(slot.time)}
                        className={`py-3 rounded-full text-sm font-semibold border-2 transition-all duration-150 ${
                          isSelected
                            ? 'bg-primary text-white border-primary shadow-md hover:opacity-95'
                            : 'border-slate-200 text-slate-700 hover:border-primary hover:bg-primary/5'
                        }`}
                      >
                        {slot.time}
                        <span className="block text-[9px] opacity-70 font-normal mt-0.5">
                          {slot.availableTables} mesa{slot.availableTables !== 1 ? 's' : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="py-16 text-center bg-slate-50 border border-dashed rounded-2xl flex flex-col items-center justify-center p-4">
                  <span className="material-symbols-outlined text-3xl text-slate-300 mb-2">event_busy</span>
                  <p className="text-sm font-bold text-slate-500">No hay horarios disponibles</p>
                  <p className="text-xs text-slate-400 max-w-[240px] mx-auto mt-1">
                    Intenta cambiar la fecha, reducir la cantidad de personas o verifica que no sea lunes (cerrado).
                  </p>
                </div>
              )}
            </div>

            <div>
              {selectedSlot && slots.find(s => s.time === selectedSlot) && (
                <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-800 flex items-center gap-2 mb-4 animate-fade-in">
                  <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>info</span>
                  <span>
                    ¡Excelente elección! Quedan {slots.find(s => s.time === selectedSlot)?.availableTables} mesa(s) para {watchPeople} personas a las {selectedSlot}.
                  </span>
                </div>
              )}

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-base">warning</span>
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !selectedSlot}
                className="w-full bg-primary hover:bg-[#086a8a] text-white font-bold py-4 rounded-full transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-40 disabled:pointer-events-none active:scale-95 duration-200"
              >
                {submitting ? (
                  <LoadingSpinner />
                ) : (
                  <>
                    <span className="material-symbols-outlined">check</span>
                    Confirmar Reserva {selectedSlot && `· ${selectedSlot}`}
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
