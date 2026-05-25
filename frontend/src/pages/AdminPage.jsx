import { useEffect, useState, useMemo } from 'react';
import { useReservations } from '../hooks/useReservations';
import { updateReservation } from '../api/reservations';
import { getTables, createTable, deleteTable } from '../api/tables';
import { getAvailabilityList, updateAvailability } from '../api/availability';
import LoadingSpinner from '../components/LoadingSpinner';

/* ── Constants ────────────────────────────────────────────── */
const STATUS_CFG = {
  pending:   { label: 'Pendiente',  bg: 'bg-amber-100',  text: 'text-amber-800',  border: 'border-amber-200',  dot: 'bg-amber-400'  },
  confirmed: { label: 'Confirmada', bg: 'bg-blue-50',    text: 'text-blue-700',   border: 'border-blue-200',   dot: 'bg-blue-500'   },
  completed: { label: 'Completada', bg: 'bg-green-50',   text: 'text-green-700',  border: 'border-green-200',  dot: 'bg-green-500'  },
  cancelled: { label: 'Cancelada',  bg: 'bg-slate-100',  text: 'text-slate-500',  border: 'border-slate-200',  dot: 'bg-slate-300'  },
};

const TABLE_STATUS_CFG = {
  available: { label: 'Libre',      bg: 'bg-green-50',   text: 'text-green-700',  dot: 'bg-green-400',   glow: 'shadow-[0_0_10px_rgba(74,222,128,0.5)]' },
  reserved:  { label: 'Reservada',  bg: 'bg-amber-50',   text: 'text-amber-700',  dot: 'bg-amber-400',   glow: 'shadow-[0_0_10px_rgba(251,191,36,0.5)]' },
  occupied:  { label: 'Ocupada',    bg: 'bg-red-50',     text: 'text-red-600',    dot: 'bg-red-400',     glow: 'shadow-[0_0_10px_rgba(248,113,113,0.5)]' },
};

const DAY_NAMES = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];

function fmt(dateStr) {
  return new Date(dateStr).toLocaleString('es-CO', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function fmtDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('es-CO', { weekday: 'short', month: 'short', day: 'numeric' });
}
function fmtTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
}

/* ── Toast notification ──────────────────────────────────── */
function Toast({ msg, type = 'success', onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3200); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className={`fixed bottom-6 right-6 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-bold animate-fade-in border
      ${type === 'success' ? 'bg-green-600 text-white border-green-500' : 'bg-red-600 text-white border-red-500'}`}>
      <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings:"'FILL' 1" }}>
        {type === 'success' ? 'check_circle' : 'error'}
      </span>
      {msg}
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100 text-white">✕</button>
    </div>
  );
}

/* ── Reservation detail drawer ───────────────────────────── */
function ReservationCard({ r, onStatusChange, updating }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = STATUS_CFG[r.status] || STATUS_CFG.pending;
  const canConfirm   = r.status === 'pending';
  const canComplete  = r.status === 'confirmed';
  const canCancel    = ['pending','confirmed'].includes(r.status);

  return (
    <div className={`rounded-2xl border ${cfg.border} bg-white overflow-hidden transition-all duration-200 hover:shadow-md`}>
      {/* Header row - always visible */}
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full text-left p-4 flex items-center gap-3"
      >
        {/* Status dot */}
        <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${cfg.dot}`} />

        {/* Client */}
        <div className="flex-1 min-w-0">
          <div className="font-bold text-slate-800 text-sm truncate">{r.clientName}</div>
          <div className="text-[10px] text-slate-400 truncate">{r.clientPhone}</div>
        </div>

        {/* Date + Time */}
        <div className="text-right flex-shrink-0 hidden sm:block">
          <div className="text-xs font-bold text-slate-700">{fmtDate(r.reservationDate)}</div>
          <div className="text-[10px] text-slate-400">{fmtTime(r.reservationDate)}</div>
        </div>

        {/* Pax */}
        <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-slate-50 flex flex-col items-center justify-center border border-slate-100">
          <span className="material-symbols-outlined text-[13px] text-slate-500">group</span>
          <span className="text-[9px] font-bold text-slate-600">{r.numberOfPeople}</span>
        </div>

        {/* Status badge */}
        <span className={`flex-shrink-0 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide rounded-full border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
          {cfg.label}
        </span>

        <span className="material-symbols-outlined text-slate-300 text-base flex-shrink-0">
          {expanded ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="border-t border-slate-100 px-4 pb-4 animate-fade-in">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3 mb-4">
            <div className="bg-slate-50 rounded-xl p-3">
              <div className="text-[9px] text-slate-400 uppercase font-bold mb-1">Email</div>
              <div className="text-xs font-medium text-slate-700 truncate">{r.clientEmail}</div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3">
              <div className="text-[9px] text-slate-400 uppercase font-bold mb-1">Mesa</div>
              <div className="text-xs font-medium text-slate-700">
                {r.table ? `#${r.table.tableNumber} · ${r.table.location === 'terraza' ? 'Terraza' : 'Interior'}` : '—'}
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3">
              <div className="text-[9px] text-slate-400 uppercase font-bold mb-1">Reserva #</div>
              <div className="text-xs font-mono font-bold text-slate-700">{r.id}</div>
            </div>
            {r.notes && (
              <div className="bg-amber-50 rounded-xl p-3 col-span-2 sm:col-span-3">
                <div className="text-[9px] text-amber-600 uppercase font-bold mb-1">Notas</div>
                <div className="text-xs text-amber-800 italic">{r.notes}</div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 flex-wrap">
            {canConfirm && (
              <button
                onClick={() => onStatusChange(r.id, 'confirmed')}
                disabled={updating === r.id}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all active:scale-95 disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-sm">check</span>
                Confirmar
              </button>
            )}
            {canComplete && (
              <button
                onClick={() => onStatusChange(r.id, 'completed')}
                disabled={updating === r.id}
                className="flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-xl transition-all active:scale-95 disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-sm">task_alt</span>
                Completar servicio
              </button>
            )}
            {canCancel && (
              <button
                onClick={() => onStatusChange(r.id, 'cancelled')}
                disabled={updating === r.id}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 text-xs font-bold rounded-xl transition-all active:scale-95 disabled:opacity-50 border border-slate-200 hover:border-red-200"
              >
                <span className="material-symbols-outlined text-sm">cancel</span>
                Cancelar
              </button>
            )}
            {updating === r.id && <LoadingSpinner />}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Table visual card ───────────────────────────────────── */
function TableCard({ table, todayReservations, onDelete }) {
  const cfg = TABLE_STATUS_CFG[table.status] || TABLE_STATUS_CFG.available;
  const myReservations = todayReservations.filter(r => r.tableId === table.id && r.status !== 'cancelled');

  return (
    <div className={`rounded-2xl border overflow-hidden transition-all ${cfg.glow}`}
         style={{ background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)', borderColor: 'rgba(148,163,184,0.2)' }}>
      {/* Card Header */}
      <div className={`px-4 py-3 flex items-center justify-between ${cfg.bg}`}>
        <div className="flex items-center gap-2.5">
          <div className={`w-3 h-3 rounded-full ${cfg.dot} shadow-sm`} />
          <div>
            <div className="font-extrabold text-slate-800 text-sm">Mesa #{table.tableNumber}</div>
            <div className="text-[10px] text-slate-500 capitalize">{table.location} · hasta {table.capacity} pax</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.text} border-current/20`}>
            {cfg.label}
          </span>
          <button
            onClick={() => onDelete(table.id, table.tableNumber)}
            className="p-1 text-slate-300 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
            title="Eliminar mesa"
          >
            <span className="material-symbols-outlined text-[14px]">delete</span>
          </button>
        </div>
      </div>

      {/* Today's reservations for this table */}
      <div className="p-3">
        {myReservations.length === 0 ? (
          <p className="text-[10px] text-slate-300 text-center py-2 italic">Sin reservas hoy</p>
        ) : (
          <div className="space-y-1.5">
            {myReservations.map(r => {
              const rcfg = STATUS_CFG[r.status] || STATUS_CFG.pending;
              return (
                <div key={r.id} className={`flex items-center gap-2 p-2 rounded-xl text-[10px] border ${rcfg.border} ${rcfg.bg}`}>
                  <span className="material-symbols-outlined text-[12px] text-slate-400">schedule</span>
                  <span className="font-bold text-slate-700">{fmtTime(r.reservationDate)}</span>
                  <span className="text-slate-500 flex-1 truncate">{r.clientName}</span>
                  <span className={`font-extrabold ${rcfg.text}`}>{r.numberOfPeople}p</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main AdminPage ──────────────────────────────────────── */
export default function AdminPage() {
  const { reservations, loading: loadingReservations, fetchReservations, cancelReservation } = useReservations();
  const [activeTab, setActiveTab] = useState('reservations'); // 'reservations' | 'tables' | 'availability'
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [updating, setUpdating] = useState(null);
  const [toast, setToast] = useState(null);

  const [tables, setTables] = useState([]);
  const [loadingTables, setLoadingTables] = useState(false);

  const [availability, setAvailability] = useState([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [availabilityData, setAvailabilityData] = useState([]);
  const [availabilitySaving, setAvailabilitySaving] = useState(false);

  // Add table form
  const [showAddTable, setShowAddTable] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newTableCapacity, setNewTableCapacity] = useState('4');
  const [newTableLocation, setNewTableLocation] = useState('interior');
  const [tableSaving, setTableSaving] = useState(false);

  useEffect(() => {
    fetchReservations({ limit: 200 });
    loadTables();
    loadAvailability();
  }, []);

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  const loadTables = async () => {
    setLoadingTables(true);
    try { const { data } = await getTables(); setTables(data.data || []); }
    catch { /* silent */ }
    finally { setLoadingTables(false); }
  };

  const loadAvailability = async () => {
    setLoadingAvailability(true);
    try {
      const { data } = await getAvailabilityList();
      const records = data.availability || [];
      setAvailability(records);
      setAvailabilityData(JSON.parse(JSON.stringify(records)));
    } catch { /* silent */ }
    finally { setLoadingAvailability(false); }
  };

  const handleStatusChange = async (id, status) => {
    setUpdating(id);
    try {
      await updateReservation(id, { status });
      await fetchReservations({ limit: 200 });
      await loadTables();
      showToast(status === 'confirmed' ? '✓ Reserva confirmada' : status === 'completed' ? '✓ Servicio completado' : '✓ Cancelado');
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al actualizar', 'error');
    } finally { setUpdating(null); }
  };

  const handleCancelReservation = async (id) => {
    if (!confirm('¿Seguro que deseas cancelar esta reserva?')) return;
    await handleStatusChange(id, 'cancelled');
  };

  const handleCreateTable = async (e) => {
    e.preventDefault();
    const num = parseInt(newTableNumber);
    if (isNaN(num) || num < 1 || num > 99) { showToast('Número de mesa inválido (1-99)', 'error'); return; }
    setTableSaving(true);
    try {
      await createTable({ tableNumber: num, capacity: parseInt(newTableCapacity), location: newTableLocation });
      await loadTables();
      setNewTableNumber('');
      setShowAddTable(false);
      showToast(`Mesa #${num} creada exitosamente`);
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al crear mesa. ¿Número duplicado?', 'error');
    } finally { setTableSaving(false); }
  };

  const handleDeleteTable = async (id, num) => {
    if (!confirm(`¿Eliminar Mesa #${num}?`)) return;
    try { await deleteTable(id); await loadTables(); showToast(`Mesa #${num} eliminada`); }
    catch (err) { showToast(err.response?.data?.error || 'Error al eliminar', 'error'); }
  };

  const toggleDayOpen = (dayIdx) =>
    setAvailabilityData(prev => prev.map(d => d.dayOfWeek === dayIdx ? { ...d, isOpen: !d.isOpen } : d));

  const handleTimeChange = (dayIdx, field, value) =>
    setAvailabilityData(prev => prev.map(d => d.dayOfWeek === dayIdx ? { ...d, [field]: value } : d));

  const handleSaveAvailability = async () => {
    setAvailabilitySaving(true);
    try {
      await Promise.all(availabilityData.map(day =>
        updateAvailability(day.dayOfWeek, {
          openingTime: day.openingTime, closingTime: day.closingTime,
          lastReservationTime: day.lastReservationTime, isOpen: day.isOpen,
        })
      ));
      await loadAvailability();
      showToast('Horarios guardados correctamente');
    } catch (err) {
      showToast(err.response?.data?.error || 'Error al guardar horarios', 'error');
    } finally { setAvailabilitySaving(false); }
  };

  // Filtering
  const todayStr = new Date().toDateString();
  const filtered = useMemo(() => {
    let r = reservations;
    if (filter) r = r.filter(x => x.status === filter);
    if (dateFilter) r = r.filter(x => new Date(x.reservationDate).toISOString().startsWith(dateFilter));
    if (search) {
      const q = search.toLowerCase();
      r = r.filter(x =>
        x.clientName?.toLowerCase().includes(q) ||
        x.clientEmail?.toLowerCase().includes(q) ||
        x.clientPhone?.includes(q) ||
        x.id?.toString() === q
      );
    }
    return r.sort((a, b) => new Date(a.reservationDate) - new Date(b.reservationDate));
  }, [reservations, filter, dateFilter, search]);

  const todayReservations = reservations.filter(r => new Date(r.reservationDate).toDateString() === todayStr);

  const stats = {
    total: reservations.length,
    pending: reservations.filter(r => r.status === 'pending').length,
    today: todayReservations.filter(r => r.status !== 'cancelled').length,
    completed: reservations.filter(r => r.status === 'completed').length,
  };

  // Tab: button
  const Tab = ({ id, icon, label, count }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
        activeTab === id
          ? 'bg-white text-primary shadow-md'
          : 'text-white/80 hover:bg-white/10 hover:text-white'
      }`}
    >
      <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
      {label}
      {count != null && (
        <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
          activeTab === id ? 'bg-primary text-white' : 'bg-white/20 text-white'
        }`}>{count}</span>
      )}
    </button>
  );

  return (
    <div className="min-h-screen" style={{ background: '#f0f4f8' }}>

      {/* ── BANNER ──────────────────────────────────────────────────── */}
      <div className="banner-primary noise-overlay relative overflow-hidden pb-4 pt-8 px-6 md:px-12">
        <div className="absolute top-0 right-0 -translate-y-1/3 translate-x-1/4 opacity-[0.06] pointer-events-none">
          <span className="material-symbols-outlined text-[280px]" style={{ fontVariationSettings: "'wght' 100" }}>waves</span>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Title row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-extrabold text-white drop-shadow mb-0.5">Panel de Control</h1>
              <p className="text-white/65 text-sm">Surfer Grill · Pradomar</p>
            </div>
            <button
              onClick={() => { fetchReservations({ limit: 200 }); loadTables(); }}
              className="flex items-center gap-1.5 text-xs text-white/70 hover:text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl transition-all"
            >
              <span className="material-symbols-outlined text-base">refresh</span>
              Actualizar
            </button>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Reservas hoy',   value: stats.today,    icon: 'today',         color: 'text-blue-200'   },
              { label: 'Pendientes',     value: stats.pending,  icon: 'pending_actions', color: 'text-amber-300'  },
              { label: 'Total histórico',value: stats.total,    icon: 'book_online',   color: 'text-white/60'   },
              { label: 'Completadas',    value: stats.completed,icon: 'task_alt',       color: 'text-green-300'  },
            ].map(s => (
              <div key={s.label} className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
                <div className="flex items-center justify-between mb-1">
                  <span className={`material-symbols-outlined text-lg ${s.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{s.icon}</span>
                </div>
                <div className="text-3xl font-extrabold text-white">{s.value}</div>
                <div className="text-[10px] text-white/55 font-medium mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Tab row */}
          <div className="flex gap-1.5 flex-wrap">
            <Tab id="reservations" icon="book_online"      label="Reservas"      count={stats.pending || null} />
            <Tab id="tables"       icon="table_restaurant" label="Mesas"         count={tables.length || null} />
            <Tab id="availability" icon="edit_calendar"    label="Disponibilidad" />
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-6 md:px-12 py-8">

        {/* ═══ TAB: RESERVAS ════════════════════════════════════════ */}
        {activeTab === 'reservations' && (
          <div>
            {/* Filter bar */}
            <div className="bento-panel p-4 flex flex-col md:flex-row gap-3 mb-6">
              {/* Status pills */}
              <div className="flex flex-wrap gap-1.5 flex-1">
                {[
                  { v: '',          label: 'Todas' },
                  { v: 'pending',   label: 'Pendientes' },
                  { v: 'confirmed', label: 'Confirmadas' },
                  { v: 'completed', label: 'Completadas' },
                  { v: 'cancelled', label: 'Canceladas' },
                ].map(s => (
                  <button
                    key={s.v}
                    onClick={() => setFilter(s.v)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                      filter === s.v
                        ? 'text-white shadow-sm'
                        : 'text-slate-500 hover:bg-slate-100'
                    }`}
                    style={filter === s.v ? { background: 'linear-gradient(135deg, #064e6b, #0A7EA4)' } : {}}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* Date filter */}
              <input
                type="date"
                value={dateFilter}
                onChange={e => setDateFilter(e.target.value)}
                className="rounded-xl border-slate-200 focus:ring-primary focus:border-primary text-xs px-3 py-2"
              />

              {/* Search */}
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-base">search</span>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 text-xs rounded-xl border-slate-200 focus:ring-primary focus:border-primary w-52 placeholder-slate-400"
                  placeholder="Cliente, email, #ID…"
                />
              </div>

              {/* Clear */}
              {(filter || search || dateFilter) && (
                <button
                  onClick={() => { setFilter(''); setSearch(''); setDateFilter(''); }}
                  className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 px-2"
                >
                  <span className="material-symbols-outlined text-sm">filter_alt_off</span>
                  Limpiar
                </button>
              )}
            </div>

            {/* Results count */}
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-slate-400 font-medium">
                {filtered.length} reserva{filtered.length !== 1 ? 's' : ''} {filter ? `· ${STATUS_CFG[filter]?.label || filter}` : ''}
              </p>
            </div>

            {/* Reservations list */}
            {loadingReservations ? (
              <div className="flex justify-center py-20"><LoadingSpinner /></div>
            ) : filtered.length === 0 ? (
              <div className="bento-panel py-20 flex flex-col items-center gap-3 text-slate-300">
                <span className="material-symbols-outlined text-5xl">event_busy</span>
                <p className="font-bold text-slate-400">No hay reservas que coincidan</p>
                <p className="text-xs text-slate-300">Cambia los filtros para ver más resultados</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map(r => (
                  <ReservationCard
                    key={r.id}
                    r={r}
                    onStatusChange={handleStatusChange}
                    updating={updating}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══ TAB: MESAS ═══════════════════════════════════════════ */}
        {activeTab === 'tables' && (
          <div>
            {/* Header row */}
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div>
                <h2 className="font-display font-bold text-xl text-slate-800">Estado de Mesas</h2>
                <p className="text-xs text-slate-400 mt-0.5">Reservas del día visibles en cada tarjeta de mesa</p>
              </div>
              <button
                onClick={() => { setShowAddTable(true); }}
                className="btn-primary flex items-center gap-2 text-white text-sm font-bold px-5 py-2.5 rounded-xl active:scale-95"
              >
                <span className="material-symbols-outlined text-base">add</span>
                Nueva Mesa
              </button>
            </div>

            {/* Legend */}
            <div className="flex gap-4 mb-5 flex-wrap">
              {Object.entries(TABLE_STATUS_CFG).map(([k, v]) => (
                <div key={k} className="flex items-center gap-1.5 text-xs text-slate-500">
                  <div className={`w-2.5 h-2.5 rounded-full ${v.dot}`} />
                  {v.label}
                </div>
              ))}
            </div>

            {/* Tables grid */}
            {loadingTables ? (
              <div className="flex justify-center py-16"><LoadingSpinner /></div>
            ) : tables.length === 0 ? (
              <div className="bento-panel py-20 flex flex-col items-center gap-3 text-slate-300">
                <span className="material-symbols-outlined text-5xl">table_restaurant</span>
                <p className="font-bold text-slate-400">No hay mesas creadas</p>
                <button
                  onClick={() => setShowAddTable(true)}
                  className="mt-2 text-primary font-bold text-sm flex items-center gap-1 hover:underline"
                >
                  <span className="material-symbols-outlined text-base">add_circle</span>
                  Agregar primera mesa
                </button>
              </div>
            ) : (
              <>
                {/* Interior */}
                {['interior','terraza'].map(loc => {
                  const locTables = tables.filter(t => t.location === loc);
                  if (!locTables.length) return null;
                  return (
                    <div key={loc} className="mb-8">
                      <div className="flex items-center gap-3 mb-4">
                        <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                          {loc === 'terraza' ? 'deck' : 'meeting_room'}
                        </span>
                        <h3 className="font-bold text-slate-700 text-base capitalize">
                          {loc === 'terraza' ? 'Terraza al Mar' : 'Salón Interior'}
                        </h3>
                        <span className="text-xs text-slate-400">· {locTables.length} mesa{locTables.length !== 1 ? 's' : ''}</span>
                        <div className="h-px flex-1 bg-slate-200" />
                        {/* mini status summary */}
                        <div className="flex gap-2">
                          {[['available','Libres','green'],['reserved','Reservadas','amber'],['occupied','Ocupadas','red']].map(([k,l,c]) => {
                            const n = locTables.filter(t => t.status === k).length;
                            return n > 0 ? (
                              <span key={k} className={`text-[10px] font-bold text-${c}-600 bg-${c}-50 px-2 py-0.5 rounded-full`}>{n} {l}</span>
                            ) : null;
                          })}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {locTables
                          .sort((a,b) => a.tableNumber - b.tableNumber)
                          .map(t => (
                            <TableCard
                              key={t.id}
                              table={t}
                              todayReservations={todayReservations}
                              onDelete={handleDeleteTable}
                            />
                          ))
                        }
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {/* ═══ TAB: DISPONIBILIDAD ══════════════════════════════════ */}
        {activeTab === 'availability' && (
          <div>
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div>
                <h2 className="font-display font-bold text-xl text-slate-800">Horarios Semanales</h2>
                <p className="text-xs text-slate-400 mt-0.5">Configura apertura y cierre por día de la semana</p>
              </div>
              <button
                onClick={handleSaveAvailability}
                disabled={availabilitySaving}
                className="btn-primary flex items-center gap-2 text-white text-sm font-bold px-5 py-2.5 rounded-xl active:scale-95 disabled:opacity-50"
              >
                {availabilitySaving ? <LoadingSpinner /> : (
                  <>
                    <span className="material-symbols-outlined text-base">save_as</span>
                    Guardar cambios
                  </>
                )}
              </button>
            </div>

            {loadingAvailability ? (
              <div className="flex justify-center py-16"><LoadingSpinner /></div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {availabilityData.map(day => (
                  <div
                    key={day.dayOfWeek}
                    className={`rounded-2xl border overflow-hidden transition-all ${
                      day.isOpen
                        ? 'border-slate-200 bg-white shadow-sm'
                        : 'border-slate-100 bg-slate-50 opacity-70'
                    }`}
                  >
                    {/* Day header */}
                    <div className={`px-4 py-3 flex items-center justify-between ${day.isOpen ? 'bg-primary/5' : 'bg-slate-100'}`}>
                      <span className="font-bold text-slate-800 text-sm">{DAY_NAMES[day.dayOfWeek]}</span>
                      {/* Toggle */}
                      <button
                        onClick={() => toggleDayOpen(day.dayOfWeek)}
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 focus:outline-none ${
                          day.isOpen ? 'bg-green-500' : 'bg-slate-300'
                        }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                          day.isOpen ? 'translate-x-5' : 'translate-x-0'
                        }`} />
                      </button>
                    </div>

                    {/* Time fields */}
                    {day.isOpen ? (
                      <div className="p-4 space-y-3">
                        {[
                          { field: 'openingTime',        label: 'Apertura',        icon: 'wb_sunny',    ph: '11:30' },
                          { field: 'lastReservationTime',label: 'Última reserva',  icon: 'schedule',    ph: '22:00' },
                          { field: 'closingTime',        label: 'Cierre',          icon: 'nightlight',  ph: '23:00' },
                        ].map(({ field, label, icon, ph }) => (
                          <div key={field}>
                            <label className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase mb-1.5">
                              <span className="material-symbols-outlined text-[13px]">{icon}</span>
                              {label}
                            </label>
                            <input
                              type="text"
                              pattern="^\d{2}:\d{2}$"
                              value={day[field] || ''}
                              onChange={e => handleTimeChange(day.dayOfWeek, field, e.target.value)}
                              className="w-full text-center py-2 rounded-xl border-slate-200 focus:ring-primary focus:border-primary text-sm font-bold text-slate-700"
                              placeholder={ph}
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 flex flex-col items-center justify-center gap-2 py-8">
                        <span className="material-symbols-outlined text-2xl text-slate-300">do_not_disturb</span>
                        <span className="text-xs text-slate-400 font-bold">Cerrado al público</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* ── MODAL: ADD TABLE ──────────────────────────────────────── */}
      {showAddTable && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
          style={{ background: 'rgba(3,20,40,0.80)', backdropFilter: 'blur(10px)' }}
          onClick={e => e.target === e.currentTarget && setShowAddTable(false)}
        >
          <form
            onSubmit={handleCreateTable}
            className="bg-white rounded-3xl w-full max-w-md overflow-hidden"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            <div className="banner-primary noise-overlay p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>add_box</span>
                <h2 className="font-display font-bold text-xl">Nueva Mesa</h2>
              </div>
              <button type="button" onClick={() => setShowAddTable(false)} className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white font-bold transition">✕</button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Número de Mesa *</label>
                <input
                  type="number" required min="1" max="99"
                  value={newTableNumber} onChange={e => setNewTableNumber(e.target.value)}
                  className="w-full rounded-xl border-slate-200 focus:border-primary focus:ring-primary px-4 py-2.5 text-sm"
                  placeholder="Ej: 12"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Capacidad</label>
                <div className="grid grid-cols-6 gap-2">
                  {[2,4,6,8,10,12].map(c => (
                    <button
                      key={c} type="button"
                      onClick={() => setNewTableCapacity(String(c))}
                      className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
                        newTableCapacity === String(c)
                          ? 'text-white shadow-md'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                      style={newTableCapacity === String(c) ? { background: 'linear-gradient(135deg,#064e6b,#0A7EA4)' } : {}}
                    >{c}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Ubicación</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { v: 'interior', label: 'Interior', icon: 'meeting_room' },
                    { v: 'terraza',  label: 'Terraza',  icon: 'deck' },
                  ].map(loc => (
                    <button
                      key={loc.v} type="button"
                      onClick={() => setNewTableLocation(loc.v)}
                      className={`flex flex-col items-center gap-1.5 py-4 rounded-2xl border-2 font-bold text-sm transition-all ${
                        newTableLocation === loc.v
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-slate-200 text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>{loc.icon}</span>
                      {loc.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 pb-6 flex gap-3">
              <button type="button" onClick={() => setShowAddTable(false)}
                className="flex-1 border border-slate-200 text-slate-600 py-3 rounded-xl font-bold text-sm hover:bg-slate-50 transition"
              >Cancelar</button>
              <button type="submit" disabled={tableSaving}
                className="flex-1 btn-primary text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {tableSaving ? <LoadingSpinner /> : <><span className="material-symbols-outlined text-base">save</span>Guardar</>}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── TOAST ─────────────────────────────────────────────────── */}
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

    </div>
  );
}
