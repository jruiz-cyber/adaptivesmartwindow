import { useState } from 'react'
import './App.css'

export default function App() {
  const [opening, setOpening] = useState(40)

  return (
    <div className="app">
      <header className="header">
        <h1>Adaptive Smart Window</h1>
        <button1 
          className="header-btn" 
          onClick={() => setCurrentPage('schedules')}
        >
          Schedules
        </button1>
        <button1 
          className="header-btn" 
          onClick={() => setCurrentPage('sensors')}
        >
          Sensors
        </button1>
        <button1 
          className="header-btn" 
          onClick={() => setCurrentPage('weather')}
        >
          Weather
        </button1>
        <button1 
          className="header-btn" 
          onClick={() => setCurrentPage('settings')}
        >
          Settings
        </button1>
      </header>

      <main>

        <h2>HomePage</h2>
        <p></p>

        <section className="sensor-grid" aria-label="Sensor readings">
          <article className="sensor-card">
            <h3>Indoor temperature</h3>
            <p className="reading">85°F</p>
          </article>

          <article className="sensor-card">
            <h3>Indoor humidity</h3>
            <p className="reading">30%</p>
          </article>

          <article className="sensor-card">
            <h3>Window position</h3>
            <p className="reading">{opening}% open</p>
          </article>
        </section>

        <section className="window-controls">
          <h2>Window control</h2>

          <label htmlFor="opening">
            Window opening: {opening}%
          </label>

          <input
            id="opening"
            type="range"
            min="0"
            max="100"
            value={opening}
            onChange={(event) => setOpening(Number(event.target.value))}
          />

          <div className="range-labels">
            <span>Closed</span>
            <span>Open</span>
          </div>

          <div className="button-row">
            <button onClick={() => setOpening(0)}>Close window</button>
            <button onClick={() => setOpening(100)}>Open window</button>
          </div>
        </section>
      </main>
    </div>
  )
}