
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
