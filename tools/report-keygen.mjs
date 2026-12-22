// One-time setup: creates the key that seals reports.
//   node tools/report-keygen.mjs
// Prints the PUBLIC key (safe to share: it goes into r.html) and writes the PRIVATE key to
// report-seal-key.txt in your home folder. Paste that file's one line into GitHub -> the
// bellsobd-app repo -> Settings -> Secrets and variables -> Actions -> New repository secret,
// named REPORT_SEAL_KEY. Then keep the file somewhere safe offline. Never commit it or send it.
//
// The key is built into the apps, so a skilled person could dig it out of one. If that ever
// happens: make a new key, raise ReportSeal.keyId in the app, and add the new public key to
// r.html. Old reports keep checking out while their key stays listed there.
import { generateKeyPairSync } from 'node:crypto';
import { writeFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const out = join(homedir(), 'report-seal-key.txt');
if (existsSync(out)) {
  console.error(`${out} already exists; refusing to overwrite it.`);
  process.exit(1);
}
const { publicKey, privateKey } = generateKeyPairSync('ed25519');
// The last 32 bytes of the PKCS#8 file are the seed the app signs with.
const seed = privateKey.export({ type: 'pkcs8', format: 'der' }).subarray(-32);
writeFileSync(out, seed.toString('base64') + '\n', { mode: 0o600 });
const raw = publicKey.export({ type: 'spki', format: 'der' }).subarray(-32);
console.log('Private key written to:', out);
console.log('Public key (give this to r.html):', raw.toString('base64'));
