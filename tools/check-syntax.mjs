import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const files = ['build.mjs', 'eslint.config.js'];
for (const dir of ['src', 'test', 'tools']) {
  for (const file of readdirSync(dir, { recursive: true })) {
    if (/\.[cm]?js$/.test(file)) files.push(join(dir, file));
  }
}

for (const file of files.sort()) {
  const result = spawnSync(process.execPath, ['--check', file], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log(`Syntax checked ${files.length} JavaScript files.`);
