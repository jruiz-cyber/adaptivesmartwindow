
import { useState } from 'react';
import Home from './pages/Home';
import './App.css';

export default function App() {
  const [opening, setOpening] = useState(40);

  return (
    <div className="app">
      <header className="header">
        <h1>Adaptive Smart Window</h1>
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
