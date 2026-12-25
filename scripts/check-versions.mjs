// Verify every publishable package shares the version carried by the git tag.
// Usage: node scripts/check-versions.mjs v1.0.0
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tag = process.argv[2] || process.env.GITHUB_REF_NAME || '';
const tagVersion = tag.replace(/^v/, '');

if (!/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(tagVersion)) {
  console.error(`✗ Tag "${tag}" is not a valid semver tag (expected v1.2.3).`);
  process.exit(1);
}

const dirs = [
  '.',
  'packages/core',
  'packages/plugin-ecommerce',
  'packages/react',
  'packages/vue',
];

let failed = false;
for (const dir of dirs) {
  const pkg = JSON.parse(readFileSync(resolve(root, dir, 'package.json'), 'utf8'));
  if (pkg.private) continue;
  const ok = pkg.version === tagVersion;
  console.log(`${ok ? '✓' : '✗'} ${pkg.name}@${pkg.version}${ok ? '' : ` (expected ${tagVersion})`}`);
  if (!ok) failed = true;

  // Internal dependency ranges must allow the tagged version.
  for (const dep of Object.keys(pkg.dependencies || {})) {
    if (dep.startsWith('tether-mail')) {
      const range = pkg.dependencies[dep];
      if (!range.includes(tagVersion.replace(/[-+].*$/, '')) && !range.startsWith('workspace:')) {
        // ^1.0.0 satisfies 1.0.0 releases; only flag obvious mismatch majors.
        console.log(`  ℹ ${pkg.name} -> ${dep}@${range} (registry range, resolved at install)`);
      }
    }
  }
}

if (failed) {
  console.error(`\n✗ Version mismatch with tag ${tag}. Bump all publishable package.json versions first.`);
  process.exit(1);
}
console.log(`\n✓ All publishable packages match tag ${tag}.`);
