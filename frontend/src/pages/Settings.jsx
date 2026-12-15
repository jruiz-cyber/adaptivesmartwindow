import { useState } from 'react';
import '../styles/Feature.css';
import '../styles/Settings.css';

const SESSION_KEY = 'adaptive-window-demo-email';

function readSessionEmail() {
  try {
    return sessionStorage.getItem(SESSION_KEY) ?? '';
  } catch {
    return '';
  }
}

function AccountSettings() {
  const [sessionEmail, setSessionEmail] = useState(readSessionEmail);
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState(null);

  function signIn(event) {
    event.preventDefault();
    const address = email.trim();
    try {
      sessionStorage.setItem(SESSION_KEY, address);
      setSessionEmail(address);
      setEmail('');
      setFeedback({ text: 'Signed in for this tab.' });
    } catch {
      setFeedback({ error: true, text: 'This browser could not save the demo session.' });
    }
  }

  function signOut() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      setSessionEmail('');
      setFeedback({ text: 'Signed out.' });
    } catch {
      setFeedback({ error: true, text: 'This browser could not end the demo session.' });
    }
  }

  return (
    <section className="feature-card settings-card" aria-labelledby="account-heading">
      <div className="settings-card-heading">
        <h3 id="account-heading">Account</h3>
        <span className={`settings-status${sessionEmail ? ' settings-status-active' : ''}`}>
          {sessionEmail ? 'Signed in (demo)' : 'Signed out'}
        </span>
      </div>
      <p className="muted" id="session-details">
        Demo sign-in uses your email for this browser tab.
      </p>

      {sessionEmail ? (
        <div className="settings-form">
          <dl className="settings-detail">
            <dt>Email address</dt>
            <dd>{sessionEmail}</dd>
          </dl>
          <div className="settings-actions">
            <button type="button" className="secondary-button" onClick={signOut}>Sign Out</button>
          </div>
        </div>
      ) : (
        <form className="settings-form" onSubmit={signIn}>
          <div>
            <label className="field-label" htmlFor="account-email">Email address</label>
            <input id="account-email" name="email" type="email" autoComplete="email"
              placeholder="you@example.com" maxLength={254} required value={email}
              aria-describedby="session-details"
              onChange={(event) => { setEmail(event.target.value); setFeedback(null); }} />
          </div>
          <div className="settings-actions">
            <button type="submit">Sign In</button>
          </div>
        </form>
      )}
      <SettingsFeedback feedback={feedback} />
    </section>
  );
}

function DeviceSettings({ device, deviceConnected, onSave }) {
  const [draft, setDraft] = useState(device);
  const [feedback, setFeedback] = useState(null);

  function updateField(event) {
    const { name, value } = event.target;
    setDraft((previous) => ({ ...previous, [name]: value }));
    setFeedback(null);
  }

  function save(event) {
    event.preventDefault();
    const nextDevice = { name: draft.name.trim(), id: draft.id.trim() };
    try {
      onSave(nextDevice);
      setDraft(nextDevice);
      setFeedback({ text: 'Device settings saved.' });
    } catch {
      setFeedback({ error: true, text: 'This browser could not save the device settings.' });
    }
  }

  async function copyDeviceId() {
    try {
      await navigator.clipboard.writeText(device.id);
      setFeedback({ text: 'Device ID copied.' });
    } catch {
      setFeedback({ error: true, text: 'Select and copy the device ID from the field.' });
    }
  }

  return (
    <section className="feature-card settings-card" aria-labelledby="device-heading">
      <div className="settings-card-heading">
        <h3 id="device-heading">Window Device</h3>
        <span className={`settings-status${deviceConnected ? ' settings-status-active' : ''}`}>
          {deviceConnected ? 'Connected' : 'Not connected'}
        </span>
      </div>
      <p className="muted">ESP32-S3 Microcontroller</p>

      <form className="settings-form" onSubmit={save}>
        <div>
          <label className="field-label" htmlFor="device-name">Window name</label>
          <input id="device-name" name="name" type="text" maxLength={60} value={draft.name}
            placeholder="Living room window" onChange={updateField} />
        </div>
        <div>
          <label className="field-label" htmlFor="device-id">Device ID</label>
          <div className="settings-device-id">
            <input id="device-id" name="id" type="text" maxLength={80} value={draft.id}
              placeholder="Enter your device ID" autoCapitalize="none" autoCorrect="off"
              spellCheck={false} aria-describedby="device-id-help" onChange={updateField} />
            {device.id && draft.id === device.id && (
              <button type="button" className="secondary-button" onClick={copyDeviceId}>Copy ID</button>
            )}
          </div>
          <p className="muted settings-field-help" id="device-id-help">
           </p>
        </div>
        <div className="settings-actions">
          <button type="submit">Save Device</button>
        </div>
      </form>
      <SettingsFeedback feedback={feedback} />
    </section>
  );
}

function SettingsFeedback({ feedback }) {
  return feedback?.error
    ? <p className="form-error settings-feedback" role="alert">{feedback.text}</p>
    : <p className="form-success settings-feedback" role="status">{feedback?.text}</p>;
}

export default function Settings({ device, deviceConnected, onSaveDevice }) {
  return (
    <section className="feature-page settings-page" aria-labelledby="settings-heading">
      <div className="page-heading">
        <div>
          <h2 id="settings-heading">Settings</h2>
          <p>Manage your sign-in and identify your smart window.</p>
        </div>
      </div>
      <div className="settings-panels">
        <AccountSettings />
        <DeviceSettings device={device} deviceConnected={deviceConnected} onSave={onSaveDevice} />
      </div>
    </section>
  );
}
