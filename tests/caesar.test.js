const test = require('node:test');
const assert = require('node:assert/strict');
const cipher = require('../caesar.js');

test('known encryption and decryption vectors', () => {
  assert.equal(cipher.encrypt('HELLO WORLD!', 3), 'KHOOR ZRUOG!');
  assert.equal(cipher.decrypt('KHOOR ZRUOG!', 3), 'HELLO WORLD!');
  assert.equal(cipher.encrypt('Hello, World! 123', 5), 'Mjqqt, Btwqi! 123');
});

test('all 26 normalized shifts round-trip upper and lowercase alphabets', () => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  for (let shift = 0; shift < 26; shift++) {
    assert.equal(cipher.decrypt(cipher.encrypt(alphabet, shift), shift), alphabet, `shift ${shift}`);
  }
});

test('zero, negative, positive and large shifts normalize correctly', () => {
  assert.equal(cipher.encrypt('Abc', 0), 'Abc');
  assert.equal(cipher.encrypt('Abc', 26), 'Abc');
  assert.equal(cipher.encrypt('Abc', -1), 'Zab');
  assert.equal(cipher.encrypt('Abc', 27), 'Bcd');
  assert.equal(cipher.encrypt('Abc', 1_000_000_003), 'Pqr');
  assert.equal(cipher.decrypt('Pqr', 1_000_000_003), 'Abc');
});

test('wraparound and case are preserved', () => {
  assert.equal(cipher.encrypt('XYZ xyz', 3), 'ABC abc');
  assert.equal(cipher.decrypt('ABC abc', 3), 'XYZ xyz');
});

test('punctuation, whitespace, digits, accented and non-Latin Unicode stay unchanged', () => {
  const sample = 'Hi, café! 123\n世界 🌍 — naïve';
  assert.equal(cipher.encrypt(sample, 7), 'Op, jhmé! 123\n世界 🌍 — uhïcl');
});

test('empty text is supported', () => {
  assert.equal(cipher.encrypt('', 3), '');
  assert.equal(cipher.bruteForce('').length, 26);
});

test('invalid inputs produce clear errors', () => {
  assert.throws(() => cipher.encrypt(42, 3), /Text must be a string/);
  assert.throws(() => cipher.encrypt('text', 1.5), /whole number/);
  assert.throws(() => cipher.encrypt('text', Number.MAX_SAFE_INTEGER + 1), /whole number/);
});

test('brute force tries every decryption key including zero', () => {
  const results = cipher.bruteForce('KHOOR');
  assert.equal(results.length, 26);
  assert.equal(results[0].text, 'KHOOR');
  assert.equal(results[3].text, 'HELLO');
});

test('frequency analysis counts only English alphabet letters', () => {
  const result = cipher.letterCounts('A a! B2é');
  assert.equal(result.total, 3);
  assert.equal(result.counts[0], 2);
  assert.equal(result.counts[1], 1);
});


