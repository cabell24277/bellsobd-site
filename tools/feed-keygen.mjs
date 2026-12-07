// One-time setup: creates the release-feed signing key.
//   node tools/feed-keygen.mjs
// Prints the PUBLIC key (safe to share: it goes into the app) and writes the
// PRIVATE key to feed-signing-key.pem in your home folder. Paste that file's
// contents into GitHub → this repo → Settings → Secrets and variables → Actions
// → New repository secret, named FEED_SIGNING_KEY. Then keep the file somewhere
// safe offline (or delete it: a lost key is fixed by shipping a new public key).
// Never commit it.
import { generateKeyPairSync } from 'node:crypto';
import { writeFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const out = join(homedir(), 'feed-signing-key.pem');
if (existsSync(out)) {
  console.error(`${out} already exists; refusing to overwrite it.`);
  process.exit(1);
}
const { publicKey, privateKey } = generateKeyPairSync('ed25519');
writeFileSync(out, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
const raw = publicKey.export({ type: 'spki', format: 'der' }).subarray(-32);
console.log('Private key written to:', out);
console.log('Public key (give this to the app):', raw.toString('base64'));
