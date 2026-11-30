import { useState } from 'react';
import '../styles/Schedules.css';

// Days are stored as short IDs to make weekly schedules easy to save and send later.
const DAYS = [
  ['sun', 'Sun'], ['mon', 'Mon'], ['tue', 'Tue'], ['wed', 'Wed'],
  ['thu', 'Thu'], ['fri', 'Fri'], ['sat', 'Sat'],
];
const STORAGE_KEY = 'adaptive-window-schedules';
const EMPTY_FORM = {
  name: '', openTime: '07:00', closeTime: '09:00',
  days: ['mon', 'tue', 'wed', 'thu', 'fri'], enabled: true,
};

// Read saved schedules from this browser. This is NOT ESP32 storage or synchronization.
function loadSchedules() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

// Convert the HTML time value (HH:mm) into a readable 12-hour time.
function readableTime(time) {
  if (!time) return '—';
  const [hours, minutes] = time.split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours >= 12 ? 'PM' : 'AM'}`;
}

export default function Schedules() {
  const [schedules, setSchedules] = useState(loadSchedules);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  // Save changes locally. ESP32 synchronization can be added in this function later.
  function updateSchedules(next) {
    setSchedules(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
    catch { setError('Unable to save schedules in this browser.'); }
  }

  function openNewForm() {
    setForm({ ...EMPTY_FORM, days: [...EMPTY_FORM.days] });
    setEditingId(null);
    setError('');
    setShowForm(true);
  }

  function editSchedule(schedule) {
    setForm({ ...schedule, days: [...schedule.days] });
    setEditingId(schedule.id);
    setError('');
    setShowForm(true);
  }

  function toggleDay(day) {
    setForm((previous) => ({
      ...previous,
      days: previous.days.includes(day)
        ? previous.days.filter((item) => item !== day)
        : [...previous.days, day],
    }));
  }

  function saveSchedule(event) {
    event.preventDefault();
    if (!form.openTime || !form.closeTime || !form.days.length) {
      setError('Choose opening and closing times and at least one day.');
      return;
    }
    // Overnight schedules would need separate next-day logic on the device.
    if (form.openTime >= form.closeTime) {
      setError('For now, closing time must be later than opening time on the same day.');
      return;
    }
    const schedule = {
      ...form,
      name: form.name.trim() || 'Window schedule',
      id: editingId ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    };
    updateSchedules(editingId
      ? schedules.map((item) => item.id === editingId ? schedule : item)
      : [...schedules, schedule]);
    setShowForm(false);
    setEditingId(null);
    setError('');
  }

  function deleteSchedule(id) {
    if (!window.confirm('Delete this schedule?')) return;
    updateSchedules(schedules.filter((item) => item.id !== id));
  }

  function toggleEnabled(id) {
    updateSchedules(schedules.map((item) => item.id === id
      ? { ...item, enabled: !item.enabled } : item));
  }

  return (
    <section className="feature-page">
      <div className="page-heading">
        <div>
          <h2>Schedules</h2>
          <p>Choose when your smart window should open and close automatically.</p>
        </div>
        <button type="button" onClick={openNewForm}>+ Add Schedule</button>
      </div>

      {/* Local persistence is a frontend demo, not a command to the motor. */}
      <p className="info-note"></p>

      {schedules.length === 0 ? (
        <div className="feature-card empty-state">
          <h3>No schedules yet</h3>
          <p>Add your first schedule, such as opening at 7:00 AM and closing at 9:00 AM.</p>
          <button type="button" onClick={openNewForm}>+ Create Schedule</button>
        </div>
      ) : (
        <div className="schedule-list">
          {schedules.map((schedule) => (
            <article className="feature-card schedule-card" key={schedule.id}>
              <div className="schedule-details">
                <div className="schedule-title-row">
                  <h3>{schedule.name}</h3>
                  <span className={`status-chip ${schedule.enabled ? 'status-on' : 'status-off'}`}>
                    {schedule.enabled ? 'Enabled' : 'Paused'}
                  </span>
                </div>
                <p><strong>Open:</strong> {readableTime(schedule.openTime)} <span className="time-separator">·</span> <strong>Close:</strong> {readableTime(schedule.closeTime)}</p>
                <p className="muted">{DAYS.filter(([id]) => schedule.days.includes(id)).map(([, label]) => label).join(', ')}</p>
              </div>
              <div className="schedule-actions">
                <button type="button" className="secondary-button" onClick={() => toggleEnabled(schedule.id)}>
                  {schedule.enabled ? 'Pause' : 'Enable'}
                </button>
                <button type="button" className="secondary-button" onClick={() => editSchedule(schedule)}>Edit</button>
                <button type="button" className="danger-button" onClick={() => deleteSchedule(schedule.id)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {showForm && (
        <form className="feature-card feature-form" onSubmit={saveSchedule}>
          <h3>{editingId ? 'Edit Schedule' : 'New Schedule'}</h3>
          <label className="field-label" htmlFor="schedule-name">Schedule name</label>
          <input id="schedule-name" type="text" maxLength={60} placeholder="Morning ventilation"
            value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          <div className="form-grid">
            <div>
              <label className="field-label" htmlFor="open-time">Open window at</label>
              <input id="open-time" type="time" required value={form.openTime}
                onChange={(event) => setForm({ ...form, openTime: event.target.value })} />
            </div>
            <div>
              <label className="field-label" htmlFor="close-time">Close window at</label>
              <input id="close-time" type="time" required value={form.closeTime}
                onChange={(event) => setForm({ ...form, closeTime: event.target.value })} />
            </div>
          </div>
          <fieldset className="day-fieldset">
            <legend className="field-label">Repeat on</legend>
            <div className="day-picker">
              {DAYS.map(([id, label]) => (
                <label key={id} className={`day-choice ${form.days.includes(id) ? 'chosen' : ''}`}>
                  <input type="checkbox" checked={form.days.includes(id)}
                    onChange={() => toggleDay(id)} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions">
            <button type="submit">Save Schedule</button>
            <button type="button" className="secondary-button" onClick={() => { setShowForm(false); setError(''); }}>Cancel</button>
          </div>
        </form>
      )}
    </section>
  );
}
