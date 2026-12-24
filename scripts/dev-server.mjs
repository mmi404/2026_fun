// The built site and its Worker, on this computer only. `npm run dev:server [-- --port 8787]`
// Run `npm run build` first. Nothing is sent to Cloudflare: no account, telemetry or lookups.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

const wrangler = resolve(dirname(createRequire(import.meta.url).resolve('wrangler/package.json')), 'bin/wrangler.js');
const child = spawn(process.execPath, [wrangler, 'dev', '--local', '--ip', '127.0.0.1', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: {
    ...process.env,
    WRANGLER_SEND_METRICS: 'false',
    // otherwise the local server asks Cloudflare where in the world it is
    CLOUDFLARE_CF_FETCH_ENABLED: 'false',
  },
});
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', (code) => process.exit(code ?? 0));
