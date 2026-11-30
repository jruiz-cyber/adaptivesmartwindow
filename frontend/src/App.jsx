
import { useState } from 'react';

// Import the individual pages
import Home from './pages/Home';
import Schedules from './pages/Schedules';
import Sensors from './pages/Sensors';
import Weather from './pages/Weather';

import './App.css';

// Each entry represents a navigation button
const navigation = ['schedules', 'sensors', 'weather', 'settings'];

export default function App() {

  // Stores the current window opening percentage
  const [opening, setOpening] = useState(40);

  // Keeps track of which page the user selected
  const [currentPage, setCurrentPage] = useState('home');

  return (
    <div className="app">

      {/* Main application header */}
      <header className="header">
        <h1>
          {/* Clicking the project name returns to Home */}
          <button1
            type="button"
            className="brand-button"
            onClick={() => setCurrentPage('home')}
            aria-label="Home Dashboard"
          >
            Adaptive Smart Window
          </button1>
        </h1>

        {/* Create a navigation button for each page */}
        <nav className="nav-buttons" aria-label="Main navigation">

          {navigation.map((page) => (
            <button1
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
            </button1>
          ))}

        </nav>
      </header>

      {/* Display the selected page */}
      <main>

        {/* Home Dashboard */}
        {currentPage === 'home' && (
          <Home
            opening={opening}
            setOpening={setOpening}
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

        {/* Settings Page - Not developed yet */}
        {currentPage === 'settings' && (
          <section className="page-placeholder">
            <h2>Settings</h2>
            <p>Settings page is under development.</p>
          </section>
        )}

      </main>
    </div>
  );
}
