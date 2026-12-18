/**
 * Rebuilds ptrn from the sibling checkout (../ptrn), packs @ptrn/styles, icons, react and mcp into vendor/, and
 * installs those tarballs. Until ptrn is on npm, this is how the demo picks up a change in ptrn.
 *
 * Run with `npm run ptrn:update`.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const DEMO = path.resolve(import.meta.dirname, '..');
const PTRN = path.resolve(DEMO, '../ptrn');
const VENDOR = path.join(DEMO, 'vendor');
const PACKAGES = ['styles', 'icons', 'react', 'mcp'];

function run(command: string, args: string[], cwd: string) {
    console.log(`\n> ${command} ${args.join(' ')}  (in ${path.relative(DEMO, cwd) || '.'})`);
    execFileSync(command, args, { cwd, stdio: 'inherit' });
}

run('npm', ['run', 'build'], PTRN);
run('npm', ['run', 'build', '--workspace', '@ptrn/mcp'], PTRN);

for (const file of readdirSync(VENDOR)) if (file.endsWith('.tgz')) rmSync(path.join(VENDOR, file));
for (const name of PACKAGES) run('npm', ['pack', '--pack-destination', VENDOR], path.join(PTRN, 'packages', name));

// The lockfile records each tarball's checksum, so a plain `npm install` refuses a rebuilt tarball that kept its
// version number. Installing the tarballs by path records the new checksums (and new file names after a version bump).
const tarballs = readdirSync(VENDOR)
    .filter((file) => file.endsWith('.tgz'))
    .map((file) => `./vendor/${file}`);
run('npm', ['install', ...tarballs.filter((file) => !file.includes('-mcp-'))], DEMO);
run('npm', ['install', '--save-dev', ...tarballs.filter((file) => file.includes('-mcp-'))], DEMO);
