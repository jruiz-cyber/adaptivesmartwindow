import { useEffect, useState } from 'react';
import WeatherPreferences from '../components/WeatherPreferences';
import '../styles/Weather.css';

// Phoenix, Arizona coordinates. The API's timezone keeps forecast dates local.
const WEATHER_API = new URL('https://api.open-meteo.com/v1/forecast');
WEATHER_API.search = new URLSearchParams({
  latitude: '33.4484',
  longitude: '-112.0740',
  current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m',
  hourly: 'precipitation_probability,precipitation',
  daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
  temperature_unit: 'fahrenheit',
  wind_speed_unit: 'mph',
  precipitation_unit: 'inch',
  timezone: 'America/Phoenix',
  forecast_days: '5',
}).toString();

// Interpret weather condition codes returned by Open-Meteo (WMO codes).
function describeWeather(code) {
  if (code === 0) return 'Clear sky';
  if ([1, 2, 3].includes(code)) return 'Partly cloudy';
  if ([45, 48].includes(code)) return 'Foggy';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 66, 67].includes(code)) return 'Rain';
  if ([71, 73, 75, 77].includes(code)) return 'Snow';
  if ([80, 81, 82].includes(code)) return 'Rain showers';
  if ([85, 86].includes(code)) return 'Snow showers';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Unknown conditions';
}

const displayNumber = (value, unit = '') =>
  typeof value === 'number' ? `${Math.round(value)}${unit}` : '—';

// Format date strings without converting them into the browser's timezone.
function formatDay(dateString) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${dateString}T12:00:00Z`));
}

export default function Weather() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchWeather() {
      setLoading(true);
      setError('');

      try {
        // The browser fetches JSON weather data directly from Open-Meteo.
        const response = await fetch(WEATHER_API.toString(), {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Weather API returned ${response.status}`);

        const data = await response.json();
        if (!data.current || !data.daily) throw new Error('Weather response is incomplete');
        setWeather(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Could not update Phoenix weather. Check your connection and try again.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchWeather();
    // Update the weather every 15 minutes while this page is open.
    const interval = setInterval(fetchWeather, 15 * 60 * 1000);

    // Cancel pending requests and timers when changing pages.
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [refreshCount]);

  const current = weather?.current;
  const daily = weather?.daily;
  const rainNow = typeof current?.rain === 'number' && current.rain > 0;

  // Look at the next six forecast hours, starting with the current forecast hour.
  // Hourly timestamps are in Phoenix local time because of the API timezone setting.
  const nextHours = weather?.hourly?.time
    ?.map((time, index) => ({
      time,
      probability: weather.hourly.precipitation_probability?.[index],
      amount: weather.hourly.precipitation?.[index],
    }))
    .filter((hour) => hour.time >= (current?.time?.slice(0, 13) ?? ''))
    .slice(0, 6) ?? [];

  const validProbabilities = nextHours
    .map((hour) => hour.probability)
    .filter((value) => typeof value === 'number');
  const maxRainChance = validProbabilities.length
    ? Math.max(...validProbabilities)
    : null;

  return (
    <div className="weather-page">
      <div className="weather-heading">
        <div>
          <h2>Weather</h2>
          <p>Outdoor conditions for Phoenix, Arizona.</p>
        </div>
        <button type="button" className="weather-refresh" onClick={() => setRefreshCount((n) => n + 1)} disabled={loading}>
          {loading ? 'Updating...' : 'Refresh Weather'}
        </button>
      </div>

      {error && <p className="weather-error" role="alert">{error}</p>}
      {!weather && loading && <p role="status">Loading Phoenix weather...</p>}

      {current && (
        <>
          <section className="weather-hero" aria-label="Current outdoor conditions">
            <div>
              <p className="weather-eyebrow">Current outdoor temperature</p>
              <div className="weather-temperature">{displayNumber(current.temperature_2m, '°F')}</div>
              <p className="weather-condition">{describeWeather(current.weather_code)}</p>
              <p className="weather-muted">Feels like {displayNumber(current.apparent_temperature, '°F')}</p>
            </div>
            <div className="weather-update">
              <span className="weather-location">Phoenix, AZ</span>
              <span>Weather observation/model time: {current.time?.replace('T', ' ')} MST</span>
            </div>
          </section>

          <div className="weather-stat-grid">
            <section className="weather-card"><h3>Outdoor Humidity</h3><p className="weather-stat">{displayNumber(current.relative_humidity_2m, '%')}</p></section>
            <section className="weather-card"><h3>Wind Speed</h3><p className="weather-stat">{displayNumber(current.wind_speed_10m, ' mph')}</p></section>
            <section className="weather-card"><h3>Recent Rain</h3><p className="weather-stat">{typeof current.rain === 'number' ? `${current.rain.toFixed(2)} in` : '—'}</p><p className="weather-muted">API current interval</p></section>
          </div>

        </>
      )}

      {/* If a refresh fails, keep the controls available and skip the outdated readings. */}
      <WeatherPreferences current={error ? null : current} />

      {current && (
        <>
          <section className="weather-rain-panel" aria-label="Rain monitoring">
            <div className="weather-rain-title">
              <h3>Rain Monitoring</h3>
              <span className={`weather-status ${rainNow ? 'weather-status-rain' : 'weather-status-dry'}`}>
                {rainNow ? 'Rain reported' : 'No rain reported'}
              </span>
            </div>
            <p>{rainNow
              ? 'The weather data reports rainfall in the current interval.'
              : ''}</p>
            <p><strong>Highest rain probability (next 6 hours):</strong> {displayNumber(maxRainChance, '%')}</p>
            <p className="weather-muted"></p>
          </section>

          <section className="weather-forecast" aria-label="Five-day forecast">
            <h3>5-Day Forecast</h3>
            <div className="weather-forecast-grid">
              {daily?.time?.map((date, index) => (
                <article className="weather-forecast-day" key={date}>
                  <strong>{formatDay(date)}</strong>
                  <p>{describeWeather(daily.weather_code?.[index])}</p>
                  <p><strong>{displayNumber(daily.temperature_2m_max?.[index], '°')}</strong> / {displayNumber(daily.temperature_2m_min?.[index], '°')}</p>
                  <p className="weather-muted">Rain chance: {displayNumber(daily.precipitation_probability_max?.[index], '%')}</p>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
      <p className="weather-attribution">Weather data provided by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>.</p>
    </div>
  );
}
