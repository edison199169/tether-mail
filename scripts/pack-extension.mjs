// Zip the Chrome MV3 extension into dist-assets/tether-mail-extension-<version>.zip
// Uses .NET ZipFile via PowerShell when the `zip` binary is unavailable (Windows runners).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { version } = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const src = resolve(root, 'extension');
const outDir = resolve(root, 'dist-assets');
const zipPath = resolve(outDir, `tether-mail-extension-v${version}.zip`);

if (!existsSync(resolve(src, 'manifest.json'))) {
  console.error('extension/manifest.json missing');
  process.exit(1);
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

if (process.platform === 'win32') {
  const ps = `Compress-Archive -Path '${src}\\*' -DestinationPath '${zipPath}' -Force`;
  execFileSync('powershell.exe', ['-NoProfile', '-Command', ps], { stdio: 'inherit' });
} else {
  // ubuntu / macos runners
  execFileSync('zip', ['-r', zipPath, '.'], { cwd: src, stdio: 'inherit' });
}

console.log(`✓ Extension packed: ${zipPath}`);
