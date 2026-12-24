(function () {
  'use strict';

  const cfg = window.HN_FEATURES || {};
  if (!cfg.ENABLE_PASSWORD_PROTECTION) {
    return;
  }

  const SESSION_KEY = 'hn_wedding_access_v1';
  const SESSION_TOKEN = 'authenticated_v1';
  const EXPECTED_HASH = 'fc8e78de5078f79ac5f6f0f910e62db1cec738bc4ce3487a94b7f584d97f6014';

  const memoryFallback = { token: null };

  function getSession() {
    try {
      return window.sessionStorage.getItem(SESSION_KEY);
    } catch (_) {
      return memoryFallback.token;
    }
  }

  function setSession(value) {
    memoryFallback.token = value;
    try {
      window.sessionStorage.setItem(SESSION_KEY, value);
    } catch (_) {
      /* Ignore storage restrictions; in-memory fallback remains active for this view. */
    }
  }

  function clearSession() {
    memoryFallback.token = null;
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch (_) {
      /* Ignore storage restrictions. */
    }
  }

  function isAuthenticated() {
    return getSession() === SESSION_TOKEN;
  }

  /* Pure-JS SHA-256 so verification works identically over file://, http://, and https:// */
  function sha256(str) {
    const bytes = new TextEncoder().encode(str);
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];
    const H = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
    ];

    const bitLen = bytes.length * 8;
    const totalLen = Math.ceil((bytes.length + 9) / 64) * 64;
    const padded = new Uint8Array(totalLen);
    padded.set(bytes);
    padded[bytes.length] = 0x80;
    const view = new DataView(padded.buffer);
    view.setUint32(totalLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(totalLen - 4, bitLen >>> 0, false);

    const w = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));

    for (let offset = 0; offset < totalLen; offset += 64) {
      for (let i = 0; i < 16; i++) {
        w[i] = view.getUint32(offset + i * 4, false);
      }
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }

      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;

        h = g;
        g = f;
        f = e;
        e = (d + temp1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) >>> 0;
      }

      H[0] = (H[0] + a) >>> 0;
      H[1] = (H[1] + b) >>> 0;
      H[2] = (H[2] + c) >>> 0;
      H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0;
      H[5] = (H[5] + f) >>> 0;
      H[6] = (H[6] + g) >>> 0;
      H[7] = (H[7] + h) >>> 0;
    }

    return H.map((x) => x.toString(16).padStart(8, '0')).join('');
  }

  function verifyCredentials(username, password) {
    return sha256('hn2027::' + username.trim() + '::' + password) === EXPECTED_HASH;
  }

  // Apply lock immediately before body renders to prevent any flash of protected content.
  if (!isAuthenticated()) {
    document.documentElement.classList.add('hn-auth-locked');
  }

  function mountLogoutButton() {
    if (document.getElementById('hn-logout-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'hn-logout-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Log out and lock invitation');
    btn.title = 'Log out';
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>' +
      '<polyline points="16 17 21 12 16 7"/>' +
      '<line x1="21" y1="12" x2="9" y2="12"/>' +
      '</svg>' +
      '<span>Log out</span>';

    btn.addEventListener('click', function () {
      clearSession();
      document.documentElement.classList.add('hn-auth-locked');
      window.location.reload();
    });

    document.body.appendChild(btn);
  }

  function mountLoginGate() {
    if (document.getElementById('hn-auth-gate')) return;

    const gate = document.createElement('section');
    gate.id = 'hn-auth-gate';
    gate.lang = 'en';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'hn-auth-heading');

    gate.innerHTML =
      '<div class="hn-auth-card">' +
      '  <img class="hn-auth-crest" src="art/nh.webp" alt="Nikhil Ji &amp; Harshita" draggable="false">' +
      '  <p class="hn-auth-kicker">Private Wedding Invitation</p>' +
      '  <h1 id="hn-auth-heading" class="hn-auth-title">Harshita &amp; Nikhil Ji</h1>' +
      '  <p class="hn-auth-meta">30 &amp; 31 January 2027 · Nathdwara</p>' +
      '  <div class="hn-auth-divider" aria-hidden="true">' +
      '    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.35">' +
      '      <path d="M20 16Q11 8 20 2Q29 8 20 16" transform="rotate(0 20 20)"/>' +
      '      <path d="M20 16Q11 8 20 2Q29 8 20 16" transform="rotate(45 20 20)"/>' +
      '      <path d="M20 16Q11 8 20 2Q29 8 20 16" transform="rotate(90 20 20)"/>' +
      '      <path d="M20 16Q11 8 20 2Q29 8 20 16" transform="rotate(135 20 20)"/>' +
      '      <path d="M20 16Q11 8 20 2Q29 8 20 16" transform="rotate(180 20 20)"/>' +
      '      <path d="M20 16Q11 8 20 2Q29 8 20 16" transform="rotate(225 20 20)"/>' +
      '      <path d="M20 16Q11 8 20 2Q29 8 20 16" transform="rotate(270 20 20)"/>' +
      '      <path d="M20 16Q11 8 20 2Q29 8 20 16" transform="rotate(315 20 20)"/>' +
      '      <circle cx="20" cy="20" r="3.5"/>' +
      '    </svg>' +
      '  </div>' +
      '  <form id="hn-auth-form" class="hn-auth-form" novalidate>' +
      '    <div class="hn-auth-field">' +
      '      <label class="hn-auth-label" for="hn-auth-user">Username</label>' +
      '      <input id="hn-auth-user" class="hn-auth-input" name="username" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required placeholder="Enter username">' +
      '    </div>' +
      '    <div class="hn-auth-field">' +
      '      <label class="hn-auth-label" for="hn-auth-pass">Password</label>' +
      '      <div class="hn-auth-pw-wrap">' +
      '        <input id="hn-auth-pass" class="hn-auth-input hn-auth-input-pw" name="password" type="password" autocomplete="current-password" required placeholder="Enter password">' +
      '        <button id="hn-auth-eye" class="hn-auth-eye" type="button" aria-label="Show password" aria-pressed="false" title="Show password">' +
      '          <svg class="hn-eye-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '            <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/>' +
      '            <circle cx="12" cy="12" r="3"/>' +
      '          </svg>' +
      '          <svg class="hn-eye-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" hidden>' +
      '            <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/>' +
      '            <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/>' +
      '            <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/>' +
      '            <path d="m2 2 20 20"/>' +
      '          </svg>' +
      '        </button>' +
      '      </div>' +
      '    </div>' +
      '    <p id="hn-auth-error" class="hn-auth-error" role="alert" aria-live="polite" hidden></p>' +
      '    <button class="hn-auth-submit" type="submit">Enter Invitation</button>' +
      '  </form>' +
      '</div>';

    document.body.appendChild(gate);

    const form = gate.querySelector('#hn-auth-form');
    const userInput = gate.querySelector('#hn-auth-user');
    const passInput = gate.querySelector('#hn-auth-pass');
    const eyeBtn = gate.querySelector('#hn-auth-eye');
    const eyeOpenIcon = eyeBtn.querySelector('.hn-eye-open');
    const eyeOffIcon = eyeBtn.querySelector('.hn-eye-off');
    const errorEl = gate.querySelector('#hn-auth-error');

    function showError(msg) {
      errorEl.textContent = msg;
      errorEl.hidden = false;
    }

    function clearError() {
      if (!errorEl.hidden) {
        errorEl.hidden = true;
        errorEl.textContent = '';
      }
    }

    eyeBtn.addEventListener('click', function () {
      const revealing = passInput.type === 'password';
      passInput.type = revealing ? 'text' : 'password';
      eyeBtn.setAttribute('aria-pressed', String(revealing));
      eyeBtn.setAttribute('aria-label', revealing ? 'Hide password' : 'Show password');
      eyeBtn.title = revealing ? 'Hide password' : 'Show password';
      eyeOpenIcon.toggleAttribute('hidden', revealing);
      eyeOffIcon.toggleAttribute('hidden', !revealing);
    });

    userInput.addEventListener('input', clearError);
    passInput.addEventListener('input', clearError);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const username = userInput.value;
      const password = passInput.value;

      if (!username.trim() || !password) {
        showError('Please enter both username and password.');
        if (!username.trim()) {
          userInput.focus();
        } else {
          passInput.focus();
        }
        return;
      }

      if (!verifyCredentials(username, password)) {
        showError('Incorrect username or password. Please try again.');
        passInput.select();
        return;
      }

      clearError();
      setSession(SESSION_TOKEN);
      document.documentElement.classList.remove('hn-auth-locked');
      window.scrollTo(0, 0);
      mountLogoutButton();

      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        gate.remove();
        document.getElementById('cover')?.focus({ preventScroll: true });
      } else {
        gate.classList.add('hn-auth-leaving');
        window.setTimeout(function () {
          gate.remove();
          document.getElementById('cover')?.focus({ preventScroll: true });
        }, 320);
      }
    });

    if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
      userInput.focus({ preventScroll: true });
    }
  }

  function init() {
    if (isAuthenticated()) {
      document.documentElement.classList.remove('hn-auth-locked');
      mountLogoutButton();
    } else {
      mountLoginGate();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
