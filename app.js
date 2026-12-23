(() => {
  'use strict';
  const { ALPHABET, encrypt, decrypt, bruteForce } = CaesarCipher;
  const $ = (selector) => document.querySelector(selector);
  const input = $('#inputText');
  const output = $('#outputText');
  const shiftNumber = $('#shiftNumber');
  const shiftSlider = $('#shiftSlider');
  const validation = $('#validation');
  const themeToggle = $('#themeToggle');
  let mode = 'encrypt';
  let currentKey = 3;
  let copyTimer;

  function signedShift() {
    return mode === 'encrypt' ? currentKey : -currentKey;
  }
  function updateMapping() {
    const key = signedShift();
    const normalized = ((key % 26) + 26) % 26;
    $('#keyBadge').textContent = String(currentKey).padStart(2, '0');
    $('#normalizedShift').textContent = `${normalized} position${normalized === 1 ? '' : 's'}`;
    $('#mappingDirection').textContent = `${key >= 0 ? '+' : '−'}${Math.abs(key)}`;
    $('#cipherCaption').textContent = mode === 'encrypt' ? 'CIPHER ALPHABET' : 'PLAIN ALPHABET';
    const grid = $('#letterGrid');
    grid.replaceChildren();
    const sample = [];
    for (let i = 0; i < 26; i++) {
      const mapped = ALPHABET[(i + normalized) % 26];
      const pair = document.createElement('button');
      pair.type = 'button';
      pair.className = 'letter-pair';
      pair.setAttribute('aria-label', `${ALPHABET[i]} maps to ${mapped}`);
      pair.innerHTML = `<span class="letter">${ALPHABET[i]}</span><span class="letter cipher-letter">${mapped}</span>`;
      pair.addEventListener('click', () => {
        grid.querySelectorAll('.selected').forEach((item) => item.classList.remove('selected'));
        pair.classList.add('selected');
      });
      grid.append(pair);
      if ([0, 1, 2, 23, 24, 25].includes(i)) sample.push(`${ALPHABET[i]} → ${mapped}`);
    }
    $('#mappingExample').innerHTML = sample.join(' <span>·</span> ');
  }
  function renderSteps(text, result) {
    const list = $('#stepsList');
    list.replaceChildren();
    if (!text) {
      list.innerHTML = '<p class="empty-hint">Enter a message to see its letter-by-letter transformation.</p>';
      return;
    }
    const fragment = document.createDocumentFragment();
    Array.from(text).forEach((character, index) => {
      const transformed = Array.from(result)[index];
      const chip = document.createElement('span');
      const isLetter = /[A-Za-z]/.test(character);
      chip.className = `step-chip${isLetter ? '' : ' unchanged'}`;
      const from = document.createElement('b'); from.textContent = character === ' ' ? '␠' : character;
      const arrow = document.createElement('span'); arrow.textContent = '→';
      const to = document.createElement('i'); to.textContent = transformed === ' ' ? '␠' : transformed;
      chip.append(from, arrow, to);
      fragment.append(chip);
    });
    list.append(fragment);
  }
  function renderBrute(text) {
    const grid = $('#bruteGrid');
    grid.replaceChildren();
    if (!text) {
      grid.innerHTML = '<p class="empty-hint">Type a message above to explore all 26 possible keys.</p>';
      return;
    }
    const fragment = document.createDocumentFragment();
    bruteForce(text).forEach(({ shift, text: candidate }) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'brute-item';
      const key = document.createElement('span'); key.className = 'brute-key'; key.textContent = `KEY ${String(shift).padStart(2, '0')}`;
      const value = document.createElement('span'); value.className = 'brute-text'; value.textContent = candidate;
      button.append(key, value);
      button.addEventListener('click', () => {
        mode = 'decrypt'; currentKey = shift; shiftNumber.value = shift; shiftSlider.value = ((shift % 26) + 26) % 26;
        updateMode(); process(); $('#workspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      fragment.append(button);
    });
    grid.append(fragment);
  }
  function process() {
    const raw = shiftNumber.value.trim();
    if (!/^[+-]?\d+$/.test(raw)) {
      shiftNumber.setAttribute('aria-invalid', 'true');
      validation.hidden = false; validation.textContent = 'Enter a whole-number shift, such as 3, 0, or −4.';
      output.value = ''; $('#statusMessage').textContent = 'Waiting for a valid shift.'; return;
    }
    const shift = Number(raw);
    if (!Number.isSafeInteger(shift)) {
      shiftNumber.setAttribute('aria-invalid', 'true');
      validation.hidden = false; validation.textContent = 'That shift is too large. Enter a whole number within JavaScript safe integer limits.';
      output.value = ''; $('#statusMessage').textContent = 'Waiting for a valid shift.'; return;
    }
    validation.hidden = true; shiftNumber.removeAttribute('aria-invalid'); currentKey = shift;
    shiftSlider.value = ((shift % 26) + 26) % 26;
    const text = input.value;
    const result = mode === 'encrypt' ? encrypt(text, shift) : decrypt(text, shift);
    output.value = result;
    $('#charCount').textContent = `${text.length.toLocaleString()} / 50,000`;
    $('#statusMessage').textContent = text ? `${text.length} characters transformed.` : 'Ready when you are.';
    updateMapping(); renderSteps(text, result); renderBrute(text);
  }
  function updateMode() {
    document.querySelectorAll('.mode-btn').forEach((button) => {
      const active = button.dataset.mode === mode;
      button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
    });
    $('#inputLabel').textContent = mode === 'encrypt' ? 'Your message' : 'Ciphertext to decode';
    $('#outputLabel').textContent = mode === 'encrypt' ? 'Shifted message' : 'Decoded message';
    updateMapping();
  }
  input.addEventListener('input', process);
  shiftNumber.addEventListener('input', process);
  shiftSlider.addEventListener('input', () => { shiftNumber.value = shiftSlider.value; process(); });
  $('#shiftUp').addEventListener('click', () => { shiftNumber.value = (Number(shiftNumber.value) || 0) + 1; process(); });
  $('#shiftDown').addEventListener('click', () => { shiftNumber.value = (Number(shiftNumber.value) || 0) - 1; process(); });
  document.querySelectorAll('.mode-btn').forEach((button) => button.addEventListener('click', () => { mode = button.dataset.mode; updateMode(); process(); }));
  $('#clearBtn').addEventListener('click', () => { input.value = ''; process(); input.focus(); });
  $('#copyBtn').addEventListener('click', async () => {
    if (!output.value) { $('#statusMessage').textContent = 'There is no result to copy yet.'; return; }
    try {
      await navigator.clipboard.writeText(output.value);
      $('#statusMessage').textContent = 'Copied to clipboard.';
    } catch {
      output.focus(); output.select();
      try { document.execCommand('copy'); $('#statusMessage').textContent = 'Copied to clipboard.'; }
      catch { $('#statusMessage').textContent = 'Copy is unavailable in this browser. Select the result to copy it.'; }
    }
  });
  $('#downloadBtn').addEventListener('click', () => {
    if (!output.value) { $('#statusMessage').textContent = 'There is no result to download yet.'; return; }
    const blob = new Blob([output.value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.href = url; link.download = `caesar-${mode}-shift-${currentKey}.txt`; link.click(); URL.revokeObjectURL(url);
    $('#statusMessage').textContent = 'Text file downloaded.';
  });
  themeToggle.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    themeToggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
    try { localStorage.setItem('caesar-theme', dark ? 'dark' : 'light'); } catch {}
  });
  try {
    if (localStorage.getItem('caesar-theme') === 'dark') {
      document.documentElement.dataset.theme = 'dark'; themeToggle.setAttribute('aria-label', 'Switch to light theme');
    }
  } catch {}
  updateMode(); process();
  const navLinks = Array.from(document.querySelectorAll('.main-nav a'));
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach((link) => {
        if (link.hash === `#${visible.target.id}`) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-18% 0px -62% 0px', threshold: [0, 0.1, 0.5] });
    navLinks.forEach((link) => {
      const target = document.querySelector(link.hash);
      if (target) navObserver.observe(target);
    });
  }
})();

