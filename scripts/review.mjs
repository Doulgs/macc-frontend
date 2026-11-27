import { spawnSync } from 'node:child_process';
const checks = ['lint', 'typecheck', 'test:unit', 'build'];
for (const check of checks) {
  const result = spawnSync('pnpm', [check], {
    stdio: 'inherit',
    env: { ...process.env, NEXT_DIST_DIR: '.next-review' },
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
