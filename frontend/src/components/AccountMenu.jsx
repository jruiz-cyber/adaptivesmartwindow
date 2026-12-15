import { useEffect, useRef, useState } from 'react';
import { initials, loadAccount, saveAccount, signIn } from '../demoAccount';
import '../styles/Feature.css';
import '../styles/Settings.css';
import '../styles/AccountMenu.css';

// After sign-in, the header button shows the user's initials and opens the account menu.
export default function AccountMenu() {
  // A saved profile can still exist after sign-out, so check signedIn separately.
  const [account, setAccount] = useState(loadAccount);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const menu = useRef(null);
  const trigger = useRef(null);
  const dialog = useRef(null);
  const signedIn = account?.signedIn;

  // Close the dropdown when someone clicks or taps outside it.
  useEffect(() => {
    if (!expanded) return;
    function dismiss(event) {
      if (!menu.current.contains(event.target)) setExpanded(false);
    }
    document.addEventListener('pointerdown', dismiss);
    // Stop listening when the menu closes or the header leaves the page.
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [expanded]);

  // Return focus to the header button so keyboard users can pick up where they left off.
  function closeMenu() {
    setExpanded(false);
    trigger.current.focus();
  }

  // Open Sign In or My Account over the current page and clear any previous error.
  function openDialog() {
    closeMenu();
    setError('');
    dialog.current.showModal();
    dialog.current.querySelector('input')?.focus();
  }

  // Create or verify the account, then close the form only after the session is saved.
  async function submit(event) {
    event.preventDefault();
    // Keep a reference to the form so we can clear it after the password check finishes.
    const form = event.currentTarget;
    setBusy(true);
    setError('');
    try {
      const next = await signIn(account, new FormData(form));
      if (!next) {
        setError('Email or password is incorrect.');
        return;
      }
      saveAccount(next);
      form.reset();
      dialog.current.close();
      setAccount(next);
    } catch {
      setError('Sign-in requires HTTPS or localhost and browser storage.');
    } finally {
      setBusy(false);
    }
  }

  // Sign out but keep the profile so the user only needs an email and password next time.
  function signOut() {
    closeMenu();
    try {
      const next = { ...account, signedIn: false };
      saveAccount(next);
      setAccount(next);
    } catch {
      openDialog();
      setError('This browser could not end the demo session.');
    }
  }

  return (
    <>
      <div className="account-menu" ref={menu}
        onBlur={event => {
          // Keep the dropdown open when focus moves between its buttons.
          if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
        }}
        onKeyDown={event => {
          if (event.key === 'Escape' && expanded) closeMenu();
        }}>
        <button type="button" ref={trigger}
          className={signedIn ? 'account-avatar' : 'account-link'}
          aria-label={signedIn ? 'Account menu for ' + account.firstName + ' ' + account.lastName : undefined}
          aria-expanded={signedIn ? expanded : undefined}
          aria-haspopup={signedIn ? undefined : 'dialog'}
          onClick={signedIn ? () => setExpanded(!expanded) : openDialog}>
          {signedIn ? initials(account) : 'Sign In'}
        </button>
        {expanded && (
          <div className="account-dropdown">
            <button type="button" onClick={openDialog}>My Account</button>
            <button type="button" onClick={signOut}>Sign Out</button>
          </div>
        )}
      </div>

      {/* Wait for sign-in to finish before allowing Escape to dismiss the dialog. */}
      <dialog className="account-dialog" ref={dialog} aria-labelledby="account-heading"
        onCancel={event => { if (busy) event.preventDefault(); }}
        onClose={event => event.currentTarget.querySelector('form')?.reset()}>
        <div className="feature-page">
          <div className="settings-card-heading">
            <h2 id="account-heading">{signedIn ? 'My Account' : 'Sign In'}</h2>
            <button type="button" className="account-close" aria-label="Close" disabled={busy}
              onClick={() => dialog.current.close()}>×</button>
          </div>
          {signedIn ? (
            <dl className="settings-detail">
              <dt>{account.firstName} {account.lastName}</dt>
              <dd>{account.email}</dd>
            </dl>
          ) : (
            <form className="settings-form" onSubmit={submit} onChange={() => setError('')}>
              <p className="muted" id="session-details">
                
              </p>
              {/* Ask for names once, when creating the profile for this tab. */}
              {!account && (
                <div className="settings-names">
                  <div>
                    <label className="field-label" htmlFor="first-name">First name</label>
                    <input id="first-name" name="firstName" autoComplete="given-name"
                      required pattern=".*\S.*" maxLength={60} />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="last-name">Last name</label>
                    <input id="last-name" name="lastName" autoComplete="family-name"
                      required pattern=".*\S.*" maxLength={60} />
                  </div>
                </div>
              )}
              <div>
                <label className="field-label" htmlFor="account-email">Email address</label>
                <input id="account-email" name="email" type="email" autoComplete="username"
                  placeholder="you@example.com" maxLength={254} required />
              </div>
              <div>
                <label className="field-label" htmlFor="account-password">Password</label>
                <input id="account-password" name="password" type="password" required
                  autoComplete={account ? 'current-password' : 'new-password'}
                  aria-describedby="session-details" />
              </div>
              <div className="settings-actions">
                <button type="submit" disabled={busy}>
                  {busy ? 'Signing in…' : account ? 'Sign In' : 'Create Account & Sign In'}
                </button>
              </div>
            </form>
          )}
          {error && <p className="form-error" role="alert">{error}</p>}
        </div>
      </dialog>
    </>
  );
}
