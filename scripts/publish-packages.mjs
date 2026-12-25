// Publish all public tether-mail packages in dependency order.
// Idempotent: versions already present on the registry are skipped so a
// failed/interrupted release workflow can simply be re-run.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Topological order: core has no internal deps; the adapters depend on it;
// the root umbrella package bundles everything.
const packages = [
  'packages/core',
  'packages/plugin-ecommerce',
  'packages/react',
  'packages/vue',
  '.',
];

function sh(cmd, args, opts = {}) {
  return execFileSync(cmd, args, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
    ...opts,
  });
}

function readPkg(dir) {
  return JSON.parse(readFileSync(resolve(root, dir, 'package.json'), 'utf8'));
}

function versionExists(name, version) {
  try {
    const out = sh('npm', ['view', `${name}@${version}`, 'version'], {
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return out.trim() === version;
  } catch {
    return false;
  }
}

let published = 0;
let skipped = 0;

for (const dir of packages) {
  const pkg = readPkg(dir);
  if (pkg.private) {
    console.log(`\n⏭  Skipping private package at ${dir}`);
    continue;
  }

  const { name, version } = pkg;
  console.log(`\n── ${name}@${version} (${dir}) ────────────────────────`);

  if (versionExists(name, version)) {
    console.log(`✅ ${name}@${version} already published — skipping`);
    skipped++;
    continue;
  }

  const args = ['publish', '--access', 'public'];
  // Root umbrella package and workspaces are safe to publish from their dirs.
  console.log(`$ npm ${args.join(' ')}  (cwd: ${dir})`);
  execFileSync('npm', args, {
    cwd: resolve(root, dir),
    stdio: 'inherit',
  });
  console.log(`📦 Published ${name}@${version}`);
  published++;
}

console.log(`\n🎉 Done. newly published=${published}, already-present skipped=${skipped}`);
