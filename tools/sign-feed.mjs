// Signs releases/feed.src.json into releases/feed.json (the file the apps read).
// The private key comes from the FEED_SIGNING_KEY environment variable (a
// GitHub Actions secret) and is never written to disk.
import { createPrivateKey, sign } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const pem = process.env.FEED_SIGNING_KEY;
if (!pem) {
  console.log('FEED_SIGNING_KEY is not set; skipping (see tools/feed-keygen.mjs).');
  process.exit(0);
}
const src = JSON.parse(readFileSync('releases/feed.src.json', 'utf8'));
delete src._readme;
src.issued = Math.floor(Date.now() / 1000); // always newer than the last feed
const payload = Buffer.from(JSON.stringify(src), 'utf8');
const sig = sign(null, payload, createPrivateKey(pem));
const envelope = { v: 1, kid: Number(process.env.FEED_KEY_ID || 1), payload: payload.toString('base64'), sig: sig.toString('base64') };
writeFileSync('releases/feed.json', JSON.stringify(envelope) + '\n');
console.log('Signed releases/feed.json, issued', src.issued);
