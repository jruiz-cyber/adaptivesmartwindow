
import '../styles/Home.css';

export default function Home({ opening, setOpening, deviceName, deviceConnected }) {

  const temperature = 85;
  const humidity = 30;

  return (
    <div className="home-page">

      <div className="home-heading">
        <h2>Home Dashboard</h2>
        <p>
          Monitor and control your Adaptive Smart Window.
        </p>
      </div>

      {/* Device connection status */}
      <section className="connection-status">
        <div>
          <h3>Device Status</h3>

          <p>
            {deviceName || 'ESP32-S3 Microcontroller'}
          </p>
        </div>

        <span
          className={
            deviceConnected
              ? 'status-connected'
              : 'status-disconnected'
          }
        >
          {deviceConnected ? 'Connected' : 'Not Connected'}
        </span>
      </section>

      {/* Sensor readings */}
      <section
        className="sensor-grid"
        aria-label="Sensor readings"
      >

        <article className="sensor-card temperature-card">
          <h3>Indoor Temperature</h3>

          <p className="reading">
            {temperature}°F
          </p>

          <p className="sensor-description">
            Current room temperature
          </p>
        </article>

        <article className="sensor-card humidity-card">
          <h3>Indoor Humidity</h3>

          <p className="reading">
            {humidity}%
          </p>

          <p className="sensor-description">
            Current room humidity
          </p>
        </article>

        <article className="sensor-card position-card">
          <h3>Window Position</h3>

          <p className="reading">
            {opening}% Open
          </p>

          <p className="sensor-description">
            Simulated window opening
          </p>
        </article>

      </section>

      {/* Window controls */}
      <section className="window-controls">

        <h2>Window Control</h2>

        <p>
          Manually adjust how far your window is open.
        </p>

        <div className="window-position">

          <label htmlFor="opening">
            Window Opening: {opening}%
          </label>

          <input
            id="opening"
            type="range"
            min="0"
            max="100"
            value={opening}
            onChange={(event) =>
              setOpening(Number(event.target.value))
            }
          />

          <div className="range-labels">
            <span>0% - Closed</span>
            <span>100% - Open</span>
          </div>

        </div>

        <div className="button-row">

          <button
            className="close-button"
            onClick={() => setOpening(0)}
          >
            Close Window
          </button>

          <button
            className="open-button"
            onClick={() => setOpening(100)}
          >
            Open Window
          </button>

        </div>

      </section>

    </div>
  );
}
