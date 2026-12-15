import { useState } from 'react';
import '../styles/Feature.css';
import '../styles/Sensors.css';

const STORAGE_KEY = 'adaptive-window-sensor-limits';
const DEFAULT_LIMITS = { temperatureMin: 65, temperatureMax: 85, humidityMin: 30, humidityMax: 65 };

// Read saved user preferences;
function loadLimits() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(DEFAULT_LIMITS).map(([key, fallback]) => [
        key, Number.isFinite(Number(value[key])) && value[key] !== '' ? Number(value[key]) : fallback,
      ]));
    }
  } catch { /* Use defaults when browser data is unavailable or invalid. */ }
  return DEFAULT_LIMITS;
}

export default function Sensors() {
  const [limits, setLimits] = useState(loadLimits);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function setField(field, value) {
    setLimits((previous) => ({ ...previous, [field]: value }));
    setMessage('');
    setError('');
  }

  function saveLimits(event) {
    event.preventDefault();
    const values = Object.fromEntries(Object.entries(limits).map(([key, value]) => [key, Number(value)]));
    const { temperatureMin, temperatureMax, humidityMin, humidityMax } = values;
    if (Object.values(limits).some((value) => value === '' || !Number.isFinite(Number(value)))) {
      setError('Enter a numeric value for all four limits.'); return;
    }
    if (temperatureMin >= temperatureMax || humidityMin >= humidityMax) {
      setError('Each minimum must be lower than its maximum.'); return;
    }
    if (humidityMin < 0 || humidityMax > 100) {
      setError('Humidity must stay between 0% and 100%.'); return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
      setLimits(values);
      setError('');
      setMessage('Thresholds saved to this browser. ESP32 synchronization is not connected yet.');
    } catch {
      setError('Unable to save thresholds in this browser.');
    }
  }

  return (
    <section className="feature-page">
      <div className="page-heading">
        <div>
          <h2>Sensors</h2>
          <p>Set the indoor temperature and humidity limits for automatic window control.</p>
        </div>
      </div>
      <p className="info-note">This browser stores your automation preferences. Sensor readings appear on the Home Dashboard.</p>

      <form onSubmit={saveLimits}>
        <div className="settings-grid">
          <section className="feature-card temperature-card">
            <h3>Temperature Limits</h3>
            <p className="muted">Set the desired indoor temperature range.</p>
            <div className="form-grid">
              <div>
                <label className="field-label" htmlFor="temperature-min">Minimum (°F)</label>
                <input id="temperature-min" type="number" step="0.1" required value={limits.temperatureMin}
                  onChange={(event) => setField('temperatureMin', event.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="temperature-max">Maximum (°F)</label>
                <input id="temperature-max" type="number" step="0.1" required value={limits.temperatureMax}
                  onChange={(event) => setField('temperatureMax', event.target.value)} />
              </div>
            </div>
          </section>
          <section className="feature-card humidity-card">
            <h3>Humidity Limits</h3>
            <p className="muted">Set the desired indoor relative humidity range.</p>
            <div className="form-grid">
              <div>
                <label className="field-label" htmlFor="humidity-min">Minimum (%)</label>
                <input id="humidity-min" type="number" min="0" max="100" step="1" required value={limits.humidityMin}
                  onChange={(event) => setField('humidityMin', event.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="humidity-max">Maximum (%)</label>
                <input id="humidity-max" type="number" min="0" max="100" step="1" required value={limits.humidityMax}
                  onChange={(event) => setField('humidityMax', event.target.value)} />
              </div>
            </div>
          </section>
        </div>
        <div className="sensor-save">
          {error && <p className="form-error" role="alert">{error}</p>}
          {message && <p className="form-success" role="status">{message}</p>}
          <button type="submit">Save Sensor Limits</button>
        </div>
      </form>
    </section>
  );
}
