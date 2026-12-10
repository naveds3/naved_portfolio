#!/usr/bin/env node
import { webcrypto } from 'node:crypto';
import readline from 'node:readline';

const crypto = webcrypto;
const ITERATIONS = 100000;

function base64UrlEncode(bytes) {
  return Buffer.from(bytes)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function hashPassword(password) {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    keyMaterial,
    256
  );
  return `pbkdf2_sha256$${ITERATIONS}$${base64UrlEncode(salt)}$${base64UrlEncode(new Uint8Array(derived))}`;
}

async function main() {
  const argPassword = process.argv[2];
  if (argPassword) {
    const hash = await hashPassword(argPassword);
    console.log(hash);
    return;
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question('Enter new Admin password to hash (PBKDF2-SHA256): ', async (answer) => {
    rl.close();
    if (!answer || answer.length < 10) {
      console.error('Error: Please choose a strong password of at least 10 characters.');
      process.exit(1);
    }
    const hash = await hashPassword(answer);
    const encKey = base64UrlEncode(crypto.getRandomValues(new Uint8Array(32)));
    console.log('\nADMIN_PASSWORD_HASH (put in .dev.vars or `npx wrangler secret put ADMIN_PASSWORD_HASH`):');
    console.log(hash);
    console.log('\nOptional fresh 256-bit ENCRYPTION_KEY (`npx wrangler secret put ENCRYPTION_KEY`):');
    console.log(encKey);
  });
}

main();
