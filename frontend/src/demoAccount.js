// This demo runs entirely in the browser and can't secure access to the window.
const key = 'adaptive-window-demo-account';

// Restore the account for this tab, or return null if it's missing or incomplete.
export function loadAccount() {
  try {
    const account = JSON.parse(sessionStorage.getItem(key));
    if (['firstName', 'lastName', 'email', 'salt', 'digest'].every(
      field => typeof account?.[field] === 'string' && account[field].trim()
    )) return account;
  } catch {
    // Treat blocked storage or unreadable data like a fresh tab.
  }
  return null;
}

// Keep the profile and sign-in status available after a page refresh.
export function saveAccount(account) {
  sessionStorage.setItem(key, JSON.stringify(account));
}

// Use the first letter of each name for the profile badge.
export function initials({ firstName, lastName }) {
  return [firstName, lastName].map(name => Array.from(name.toUpperCase())[0]).join('');
}

// Hash the password with PBKDF2 so we can check it later without saving the password itself.
async function passwordDigest(password, salt) {
  const encoder = new TextEncoder();
  const material = await crypto.subtle.importKey(
    'raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2', salt: encoder.encode(salt), iterations: 600000, hash: 'SHA-256',
  }, material, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

// Create a profile on the first visit. After that, return null if the email or password is wrong.
export async function signIn(account, fields) {
  const email = fields.get('email').trim().toLowerCase();
  // The same password only produces the same hash when we reuse the account's salt.
  const salt = account?.salt ?? crypto.randomUUID();
  const digest = await passwordDigest(fields.get('password'), salt);
  if (account) {
    if (account.email !== email || account.digest !== digest) return null;
    return { ...account, signedIn: true };
  }
  return {
    firstName: fields.get('firstName').trim(),
    lastName: fields.get('lastName').trim(),
    email, salt, digest, signedIn: true,
  };
}
