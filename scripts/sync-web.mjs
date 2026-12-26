#!/usr/bin/env node
/**
 * Copy the GitHub Pages web game into www/ for the iOS bundle.
 * Source files at the repo root are left untouched.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dest = join(root, 'www');

const SKIP_NAMES = new Set([
  '.git',
  '.github',
  '.gitignore',
  '.DS_Store',
  'node_modules',
  'www',
  'ios',
  'native',
  'scripts',
  'package.json',
  'package-lock.json',
  'capacitor.config.ts',
  'capacitor.config.json',
  'README.md',
]);

function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from)) {
    if (SKIP_NAMES.has(name)) continue;
    const src = join(from, name);
    const out = join(to, name);
    const info = statSync(src);
    if (info.isDirectory()) copyTree(src, out);
    else cpSync(src, out);
  }
}

function injectNative(htmlPath) {
  if (!existsSync(htmlPath)) return;
  let html = readFileSync(htmlPath, 'utf8');
  if (html.includes('native/ios-bridge.js')) return;
  const snippet =
    '<link rel="stylesheet" href="native/ios-bridge.css">' +
    '<script src="native/ios-bridge.js" defer></script>';
  if (html.includes('</head>')) html = html.replace('</head>', snippet + '</head>');
  else html = snippet + html;
  writeFileSync(htmlPath, html);
}

rmSync(dest, { recursive: true, force: true });
copyTree(root, dest);

mkdirSync(join(dest, 'native'), { recursive: true });
cpSync(join(root, 'native/ios-bridge.js'), join(dest, 'native/ios-bridge.js'));
cpSync(join(root, 'native/ios-bridge.css'), join(dest, 'native/ios-bridge.css'));

for (const file of ['index.html', 'classic.html', 'shop.html', 'invitational.html', 'tournament-rules.html', '3d.html']) {
  injectNative(join(dest, file));
}

console.log('Synced web game into', relative(root, dest) + '/');
