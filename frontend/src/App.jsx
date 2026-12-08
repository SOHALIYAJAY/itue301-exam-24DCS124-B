import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || '';

function App() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const checkHealth = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE}/api/health`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.database ? `Database ${data.database}` : 'Health check failed');
      }
      setHealth(data);
    } catch (err) {
      setHealth(null);
      setError(err.message || 'Unable to reach backend API');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <main className="card">
      <span className="badge">Foundation Check</span>
      <h1>SwiftParcel</h1>
      <p className="subtitle">
        Full-stack parcel &amp; courier management system (React + Express + MongoDB).
      </p>

      <section className="status-box" aria-live="polite">
        <div className="status-row">
          <span className="label">Backend API</span>
          <span className={`value ${health ? 'ok' : error ? 'error' : ''}`}>
            {loading ? 'Checking...' : health ? health.status.toUpperCase() : 'UNREACHABLE'}
          </span>
        </div>
        <div className="status-row">
          <span className="label">MongoDB</span>
          <span className={`value ${health?.database === 'connected' ? 'ok' : error ? 'error' : ''}`}>
            {loading ? 'Checking...' : health ? health.database : 'disconnected'}
          </span>
        </div>
        {health?.timestamp && (
          <div className="status-row">
            <span className="label">Last Checked</span>
            <span className="value">{new Date(health.timestamp).toLocaleTimeString()}</span>
          </div>
        )}
        {error && (
          <div className="status-row">
            <span className="label">Error</span>
            <span className="value error">{error}</span>
          </div>
        )}
      </section>

      <button type="button" className="btn" onClick={checkHealth} disabled={loading}>
        {loading ? 'Checking Connection...' : 'Re-check System Health'}
      </button>
    </main>
  );
}

export default App;
