
import { useState } from 'react';
import Home from './pages/Home';
import './App.css';

// Each entry is a navigation button
const navigation = ['schedules', 'sensors', 'weather', 'settings'];

export default function App() {
  const [opening, setOpening] = useState(40);

  // Tracks the current page
  const [currentPage, setCurrentPage] = useState('home');

  return (
    <div className="app">
      <header className="header">
        <h1>
          {/*The Adaptive Smart Window becomes a button for the homepage*/}
          <button
            type="button"
            className="brand-button"
            onClick={() => setCurrentPage('home')}
            aria-label="Home Dashboard"
          >
            Adaptive Smart Window
          </button>
        </h1>

      {/* Builds a button for each element in the array */}
        <nav className="nav-buttons" aria-label="Main navigation">
          {navigation.map((page) => (
            <button1
              key={page}
              type="button"
              // Highlight the button for the currently selected page
              className={`nav-btn ${currentPage === page ? 'active' : ''}`}
              // Page changes when the button is clicked
              onClick={() => setCurrentPage(page)}
              // Shows which page is currently selected
              aria-current={currentPage === page ? 'page' : undefined}
            >
              {/* Capitalize the first letter*/}
              {page.charAt(0).toUpperCase() + page.slice(1)}
            </button1>
          ))}
        </nav>
      
      
      </header>

      <main>
        <Home
          opening={opening}
          setOpening={setOpening}
        />
      </main>
    </div>
  );
}
