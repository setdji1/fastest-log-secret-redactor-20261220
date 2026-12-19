import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const KEY = /(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

function redact(s) {
  if (s.includes('_')) s = s.replace(KEY, '[KEY]');
  if (s.includes('@')) s = s.replace(EMAIL, '[EMAIL]');
  // card needs at least 16 digits; cheap pre-check for 4 consecutive digits
  if (/\d{4}/.test(s)) s = s.replace(CARD, '[CARD]');
  return s;
}

let files = [];
try { files = readdirSync('/input').filter(f => f.endsWith('.in')); } catch {}
if (files.length) {
  if (!existsSync('/output')) mkdirSync('/output', { recursive: true });
  for (const f of files) {
    const data = readFileSync('/input/' + f, 'latin1');
    writeFileSync('/output/' + f.slice(0, -3) + '.out', redact(data), 'latin1');
  }
} else {
  const chunks = [];
  process.stdin.on('data', c => chunks.push(c));
  process.stdin.on('end', () => {
    process.stdout.write(Buffer.from(redact(Buffer.concat(chunks).toString('latin1')), 'latin1'));
  });
}
