import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const files = readdirSync(new URL('../tests/', import.meta.url))
  .filter(name => /^media-.*\.mjs$/.test(name) && name !== 'media-firestore-rules.mjs')
  .sort().map(name => `tests/${name}`);
const result = spawnSync(process.execPath, ['--experimental-transform-types', '--test', '--test-concurrency=1', ...files], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
