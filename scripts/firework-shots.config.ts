// Screenshots of every state, against the in-memory order book:
//   SHOTS=/some/dir E2E_PORT=4332 npx playwright test -c scripts/firework-shots.config.ts
import base from '../playwright.config';

/** Only the preview: the pictures need no Worker. */
const preview = [base.webServer].flat()[0]!;

export default { ...base, testDir: '.', testMatch: 'firework-shots*.spec.ts', testIgnore: [], workers: 3, webServer: { ...preview, cwd: '..' } };
