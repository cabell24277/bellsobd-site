// Makes a new owner-code verifier for the apps.
//   node owner-verifier.mjs
// Run it on your own computer. It asks for a new owner code (typing is
// hidden), or makes a strong one for you if you just press Enter, then prints
// one line like {"generation":2,"salt":"…","iterations":600000,"hash":"…"}.
// That line is safe to share and commit: it can't be turned back into the
// code. The code itself is never saved or sent anywhere. Never commit it.
//
// Raising the rounds only helps together with a NEW code: the old verifier
// stays readable in this repo's history, so the old code can still be
// attacked at its old round count. The script therefore refuses to reuse the
// current code unless you pass --keep-code.
import { pbkdf2Sync, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';

const ITERATIONS = 600000;

// The verifier the apps use today (public). Read from releases/feed.src.json
// when run inside the website repo, so it stays current.
let current = {
  generation: 2,
  salt: 'ovAAXrX07N1EGshuMK96kQ==',
  iterations: 600000,
  hash: 'd2f4022de31d3ba9ba56ba82cb8d4d2bde8e16f82fca2312716dee7a4439d137',
};
try {
  const o = JSON.parse(readFileSync(new URL('../releases/feed.src.json', import.meta.url), 'utf8')).owner;
  if (o && o.generation && o.salt && o.iterations && o.hash) current = o;
} catch {
  // Not inside the repo: use the copy above.
}
const keep = process.argv.includes('--keep-code');

function ask(prompt) {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    if (!stdin.isTTY) {
      console.error('Run this in a terminal window, so the code can be typed without showing.');
      process.exit(1);
    }
    process.stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let s = '';
    const finish = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener('data', onData);
      process.stdout.write('\n');
    };
    function onData(chunk) {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') {
          finish();
          resolve(s);
          return;
        }
        if (ch === '\u0003') {
          finish();
          process.exit(130);
        }
        if (ch === '\u007f' || ch === '\b') s = [...s].slice(0, -1).join('');
        else if (ch >= ' ') s += ch;
      }
    }
    stdin.on('data', onData);
  });
}

// 5 groups of 5 from an alphabet without look-alikes (0/O, 1/l/I): about 125 bits.
function makeCode() {
  const abc = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const groups = [];
  for (let g = 0; g < 5; g++) {
    let part = '';
    for (let i = 0; i < 5; i++) part += abc[randomInt(abc.length)];
    groups.push(part);
  }
  return groups.join('-');
}

const derive = (code, salt, iterations) => pbkdf2Sync(Buffer.from(code, 'utf8'), salt, iterations, 32, 'sha256');

let code = (await ask('New owner code (Enter = make one for me): ')).trim();
if (!code) {
  code = makeCode();
  console.log(`\nYour new owner code:\n\n    ${code}\n`);
  console.log('Save it in your password manager now. It is shown only this once.');
  await ask('Press Enter once it is saved: ');
} else {
  if (code.length < 16) {
    console.error('Use at least 16 characters (or press Enter to have one made).');
    process.exit(1);
  }
  if (code.length > 128) {
    console.error('Use at most 128 characters.');
    process.exit(1);
  }
  const again = (await ask('Type it again: ')).trim();
  if (again !== code) {
    console.error("The two didn't match. Nothing was changed.");
    process.exit(1);
  }
}

console.log('Working (a few seconds)…');
const same = timingSafeEqual(
  derive(code, Buffer.from(current.salt, 'base64'), current.iterations),
  Buffer.from(current.hash, 'hex'),
);
if (same && !keep) {
  console.error(
    'That is your current owner code. Its old verifier is public, so more rounds would not protect it.\n' +
      'Choose a new code, or run again with --keep-code if you really want to keep it.',
  );
  process.exit(1);
}

const salt = randomBytes(16);
const hash = derive(code, salt, ITERATIONS);
code = '';
const out = {
  generation: same ? current.generation : current.generation + 1,
  salt: salt.toString('base64'),
  iterations: ITERATIONS,
  hash: hash.toString('hex'),
};
console.log('\nNew verifier (safe to share; it cannot be turned back into the code):\n');
console.log(JSON.stringify(out));
console.log(
  same
    ? '\nSame code, so nobody is locked out.'
    : `\nGeneration ${out.generation}: devices unlocked with the old code lock again until the new one is entered.`,
);
