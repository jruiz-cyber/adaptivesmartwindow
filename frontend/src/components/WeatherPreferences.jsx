import { useState } from 'react';

const storageKey = 'adaptive-window-weather-preferences';

// Rain, storms, and snow use weather codes. Wind and temperature use adjustable limits.
const conditions = [
  { id: 'rain', label: 'Rain or drizzle', codes: [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82] },
  { id: 'storm', label: 'Thunderstorms', codes: [95, 96, 99] },
  { id: 'snow', label: 'Snow', codes: [71, 73, 75, 77, 85, 86] },
  { id: 'wind', label: 'Strong wind', limits: [10, 15, 20, 25, 30], unit: ' mph' },
  { id: 'heat', label: 'Hot weather', limits: [80, 85, 90, 95, 100], unit: '°F' },
  { id: 'cold', label: 'Cold weather', limits: [30, 40, 50, 55, 60], unit: '°F' },
];

// Restore saved choices or start with every condition unchecked.
function loadPreferences() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? {};
  } catch {
    return {};
  }
}

// Check one condition against the latest weather. Return null if a reading is missing.
function matches(condition, current, limit) {
  if (!current) return null;
  if (condition.codes) {
    if (condition.id === 'rain' && current.rain > 0) return true;
    if (!Number.isFinite(current.weather_code)) return null;
    return condition.codes.includes(current.weather_code);
  }
  const reading = condition.id === 'wind' ? current.wind_speed_10m : current.temperature_2m;
  if (!Number.isFinite(reading)) return null;
  return condition.id === 'cold' ? reading <= limit : reading >= limit;
}

// List the selected conditions that currently favor keeping the window closed.
function recommendation(selected, current) {
  if (!selected.length) return 'Select a condition to see a recommendation.';
  const active = selected.filter(item => item.match);
  if (active.length) {
    return 'Keep the window closed. ' + active.map(item => item.label).join(', ') + ' reported.';
  }
  if (!current || selected.some(item => item.match === null)) {
    return 'Waiting for current weather data to check your choices.';
  }
  return 'None of your selected conditions are present right now.';
}

export default function WeatherPreferences({ current }) {
  const [preferences, setPreferences] = useState(loadPreferences);
  const [saveFailed, setSaveFailed] = useState(false);

  // Apply changes immediately, even when the browser blocks local storage.
  function update(id, change) {
    const next = { ...preferences, [id]: { ...preferences[id], ...change } };
    setPreferences(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }

  // Default selection for drop down on wind and weather section is the middle option
  const options = conditions.map(condition => {
    const saved = preferences[condition.id];
    const limit = condition.limits?.includes(saved?.limit) ? saved.limit : condition.limits?.[2];
    return { ...condition, limit, enabled: saved?.enabled === true, match: matches(condition, current, limit) };
  });
  const selected = options.filter(item => item.enabled);

  return (
    <section className="weather-card weather-preferences" aria-labelledby="preferences-heading">
      <h3 id="preferences-heading">Select the Unfavorable Weather Conditions to Keep your Window Closed</h3>
      <p className="weather-muted"></p>
      <div className="weather-choices">
        {options.map(({ id, label, enabled, limits, limit, unit }) => (
          <div key={id} className={enabled ? 'weather-choice selected' : 'weather-choice'}>
            <label>
              <input type="checkbox" checked={enabled}
                onChange={event => update(id, { enabled: event.target.checked })} />
              {label}
            </label>
            {/* Enable the limit dropdown only when its condition is checked. */}
            {limits && (
              <select aria-label={label + ' threshold'} value={limit} disabled={!enabled}
                onChange={event => update(id, { limit: Number(event.target.value) })}>
                {limits.map(value => (
                  <option key={value} value={value}>
                    {value}{unit} or {id === 'cold' ? 'below' : 'above'}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}
      </div>
      <p className="weather-recommendation" role="status">{recommendation(selected, current)}</p>
      {saveFailed
        ? <small role="alert">Your browser couldn’t save these changes. They’ll reset when you leave this page.</small>
        : <small className="weather-muted">Changes saved.</small>}
    </section>
  );
}
