// Screenshots of every state, against the in-memory order book:
//   SHOTS=/some/dir E2E_PORT=4332 npx playwright test -c scripts/firework-shots.config.ts
import base from '../playwright.config';

export default { ...base, testDir: '.', testMatch: 'firework-shots.spec.ts', testIgnore: [], workers: 4, webServer: { ...base.webServer, cwd: '..' } };
