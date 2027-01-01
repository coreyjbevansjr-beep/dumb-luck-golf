#!/usr/bin/env node
/**
 * Copy the static GitHub Pages game into www/ for the Capacitor iOS bundle.
 * Root web files stay untouched so dumbluckgolf.com is unchanged.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const www = join(root, 'www');
const nativeDir = join(root, 'native');

const SKIP = new Set([
  '.git',
  '.gitignore',
  'node_modules',
  'www',
  'ios',
  'native',
  'scripts',
  'package.json',
  'package-lock.json',
  'capacitor.config.json',
  'capacitor.config.ts',
  'README.md'
]);

function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from)) {
    if (from === root && SKIP.has(name)) continue;
    const src = join(from, name);
    const dest = join(to, name);
    const st = statSync(src);
    if (st.isDirectory()) copyTree(src, dest);
    else cpSync(src, dest);
  }
}

function injectNativeBridge(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      injectNativeBridge(path);
      continue;
    }
    if (!name.endsWith('.html')) continue;
    let html = readFileSync(path, 'utf8');
    if (html.includes('native-bridge.js')) continue;
    const tag = '<script src="./native-bridge.js"></script>';
    if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, `${tag}\n</body>`);
    else html += `\n${tag}\n`;
    writeFileSync(path, html);
  }
}

if (!existsSync(nativeDir)) {
  console.error('Missing native/ folder');
  process.exit(1);
}

rmSync(www, { recursive: true, force: true });
copyTree(root, www);
cpSync(join(nativeDir, 'native-bridge.js'), join(www, 'native-bridge.js'));
injectNativeBridge(www);

const copied = [];
function list(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) list(path);
    else copied.push(relative(www, path));
  }
}
list(www);
console.log(`Synced ${copied.length} files into www/ for the iOS bundle.`);
