# Caesar Cipher Lab

A lightweight, browser-based learning tool for the Caesar cipher. The repository keeps its original name, **Ceaser-Cypher-Encrypter**, for compatibility; the correct spelling used in the product and this documentation is **Caesar Cipher**.

> **Educational use only.** A Caesar cipher is a historical substitution exercise. It is not secure encryption and must not be used to protect passwords, private messages, or any real-world data.

## Screenshot

![Caesar Cipher Lab showing the cipher workspace and live letter mapping](screenshots/caesar-cipher-lab.png)

## Run it

Open `index.html` in a current browser. No install, server, account, or build step is required. The app works locally and does not send input anywhere.

To run the automated tests, install Node.js 18 or later and run:

```sh
node --test tests/caesar.test.js
```

## Use the lab

1. Choose **Encrypt** or **Decrypt**.
2. Enter a whole-number shift. Positive, negative, zero, and large safe integers work; shifts wrap every 26 positions.
3. Type or paste a message. The result, alphabet map, letter-by-letter steps, and all 26 brute-force decryptions update as you type.
4. Select a brute-force candidate to load that key in decrypt mode. Use **Copy** or **Download** to keep the result.
5. Switch between light and dark themes with the theme control.

The input is limited to 50,000 UTF-16 code units to keep the interface responsive. Shift inputs must be whole numbers within JavaScript's safe integer range.

## Character handling

Only the 26 basic English letters `A–Z` and `a–z` are shifted. Uppercase and lowercase are preserved. Punctuation, whitespace, digits, accented letters, non-Latin scripts, symbols, and emoji pass through unchanged. For example, `Hello, World! 123` shifted by 5 becomes `Mjqqt, Btwqi! 123`.

## The algorithm

A Caesar cipher is a **substitution cipher**: each letter is replaced by a letter a fixed number of places away in the alphabet. Number the letters `A=0` through `Z=25`. For a shift key `k`:

```text
Encrypt: C = (P + k) mod 26
Decrypt: P = (C - k) mod 26
```

Modulo arithmetic wraps the result into the alphabet. For example, `Z` is 25, so `(25 + 3) mod 26 = 2`, or `C`. The implementation uses positive modulo `((n % 26) + 26) % 26`, which also handles negative keys correctly.

Known examples:

| Operation | Input | Shift | Output |
|---|---|---:|---|
| Encrypt | `HELLO WORLD!` | 3 | `KHOOR ZRUOG!` |
| Decrypt | `KHOOR ZRUOG!` | 3 | `HELLO WORLD!` |
| Encrypt | `Hello, World! 123` | 5 | `Mjqqt, Btwqi! 123` |
| Encrypt | `Abc` | -1 | `Zab` |
| Encrypt | `Abc` | 0 | `Abc` |

## Learning features

- **Alphabet mapping:** see every plain-to-cipher letter pair and wraparound.
- **Step-by-step view:** follow each input character to its result; unchanged symbols are marked too.
- **Brute force:** inspect all 26 possible decryptions, including key 0. The user identifies readable text; the tool does not claim an unreliable universal English detector.
- **Frequency analysis:** an explanation of why the common English letter `E` can provide a clue in longer texts, and why the guess can fail with short or unusual text.
- **Polished interface:** section navigation for Cipher, Break, and Learn; an animated cipher-wheel hero graphic; frosted surfaces; soft ambient color; and restrained hover motion.
- **Accessible controls:** labelled buttons and inputs, keyboard focus styles, live status, reduced-motion support, and responsive layouts.

## Why it is not secure

There are only 26 shifts, so trying every key is trivial. The cipher also preserves the message's letter-frequency patterns, which can reveal likely substitutions. Modern cryptography uses well-studied algorithms and key-management systems; a Caesar shift does not provide confidentiality against an attacker.

## Project files

- `index.html` — semantic page structure
- `styles.css` — responsive light and dark themes
- `app.js` — interface behavior
- `caesar.js` — shared cipher and analysis functions (browser and CommonJS)
- `tests/caesar.test.js` — Node built-in test suite
- `screenshots/caesar-cipher-lab.png` — screenshot of the running interface

## License

MIT. See [LICENSE](LICENSE).

[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://www.buymeacoffee.com/bhaktabsharma)

Support the project on [Buy Me a Coffee](https://www.buymeacoffee.com/bhaktabsharma).


