(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CaesarCipher = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const mod = (n, m) => ((n % m) + m) % m;

  function normalizeShift(shift) {
    if (!Number.isSafeInteger(shift)) throw new TypeError('Shift must be a whole number within JavaScript safe integer limits.');
    return mod(shift, 26);
  }

  function transform(text, shift, direction = 1) {
    if (typeof text !== 'string') throw new TypeError('Text must be a string.');
    if (direction !== 1 && direction !== -1) throw new TypeError('Direction must be 1 (encrypt) or -1 (decrypt).');
    const amount = normalizeShift(shift) * direction;
    return Array.from(text, (character) => {
      const code = character.codePointAt(0);
      const upper = code >= 65 && code <= 90;
      const lower = code >= 97 && code <= 122;
      if (!upper && !lower) return character;
      const base = upper ? 65 : 97;
      return String.fromCharCode(base + mod(code - base + amount, 26));
    }).join('');
  }

  const encrypt = (text, shift) => transform(text, shift, 1);
  const decrypt = (text, shift) => transform(text, shift, -1);
  function bruteForce(text) {
    return Array.from({ length: 26 }, (_, key) => ({ shift: key, text: decrypt(text, key) }));
  }
  function letterCounts(text) {
    const counts = Array(26).fill(0);
    for (const character of text.toUpperCase()) {
      const index = character.charCodeAt(0) - 65;
      if (index >= 0 && index < 26) counts[index]++;
    }
    const total = counts.reduce((sum, count) => sum + count, 0);
    return { counts, total, percentages: counts.map((count) => total ? count * 100 / total : 0) };
  }
  return { ALPHABET, normalizeShift, transform, encrypt, decrypt, bruteForce, letterCounts };
});
