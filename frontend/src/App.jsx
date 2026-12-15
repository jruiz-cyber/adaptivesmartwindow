
import { useState } from 'react';

// Import the individual pages
import Home from './pages/Home';
import Schedules from './pages/Schedules';
import Sensors from './pages/Sensors';
import Weather from './pages/Weather';
import Settings from './pages/Settings';
import AccountMenu from './components/AccountMenu';

import './App.css';

// Each entry represents a navigation button
const navigation = ['schedules', 'sensors', 'weather', 'settings'];
const DEVICE_STORAGE_KEY = 'adaptive-window-device';

function loadDevice() {
  try {
    const saved = JSON.parse(localStorage.getItem(DEVICE_STORAGE_KEY));
    return {
      name: typeof saved?.name === 'string' ? saved.name : '',
      id: typeof saved?.id === 'string' ? saved.id : '',
    };
  } catch {
    return { name: '', id: '' };
  }
}

export default function App() {

  // Stores the current window opening percentage
  const [opening, setOpening] = useState(40);

  // Keeps track of which page the user selected
  const [currentPage, setCurrentPage] = useState('home');
  const [device, setDevice] = useState(loadDevice);
  const deviceConnected = false;

  function saveDevice(nextDevice) {
    localStorage.setItem(DEVICE_STORAGE_KEY, JSON.stringify(nextDevice));
    setDevice(nextDevice);
  }

  return (
    <div className={currentPage === 'schedules' || currentPage === 'sensors' ? 'app app-wide' : 'app'}>

      {/* Main application header */}
      <header className="header">
        <h1>
          {/* Clicking the project name returns to Home */}
          <button
            type="button"
            className="brand-button"
            onClick={() => setCurrentPage('home')}
          >
            Adaptive Smart Window
          </button>
        </h1>

        {/* Create a navigation button for each page */}
        <nav className="nav-buttons" aria-label="Main navigation">

          {navigation.map((page) => (
            <button
              key={page}
              type="button"

              // Highlight the currently selected page
              className={`nav-btn ${currentPage === page ? 'active' : ''}`}

              // Change pages when the user clicks a button
              onClick={() => setCurrentPage(page)}

              // Identify the selected page for accessibility
              aria-current={currentPage === page ? 'page' : undefined}
            >
              {/* Capitalize the first letter */}
              {page.charAt(0).toUpperCase() + page.slice(1)}
            </button>
          ))}

        </nav>
        <AccountMenu />
      </header>

      {/* Display the selected page */}
      <main>

        {/* Home Dashboard */}
        {currentPage === 'home' && (
          <Home
            opening={opening}
            setOpening={setOpening}
            deviceName={device.name}
            deviceConnected={deviceConnected}
          />
        )}

        {/* Schedules Page */}
        {currentPage === 'schedules' && (
          <Schedules />
        )}

        {/* Sensors Page */}
        {currentPage === 'sensors' && (
          <Sensors />
        )}

        {/* Weather Page */}
        {currentPage === 'weather' && (
          <Weather />
        )}

        {currentPage === 'settings' && (
          <Settings device={device} deviceConnected={deviceConnected} onSaveDevice={saveDevice} />
        )}

      </main>
    </div>
  );
}
