/** Test page only (?sky=60): many shells at once over the whole screen, to measure frame times. */
import { seededRandom } from '../../../shared/random';
import { PLATES } from './plates';
import { crowdDpr, Sky } from './sky';
import { LIFE } from './timeline';

export function stress(count: number): void {
  const canvas = document.createElement('canvas');
  canvas.className = 'stress';
  // a crowded sky is printed at a coarser grain: the shells are small, and it halves the work twice
  const dpr = crowdDpr(count, devicePixelRatio || 1);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  document.body.append(canvas);
  document.documentElement.classList.add('night');
  const rand = seededRandom(60);
  const sky = new Sky(canvas, {
    still: () => false,
    onDone: (shell) => sky.launch({ ...shell, at: performance.now() }),
  });
  const now = performance.now();
  for (let i = 0; i < count; i++) {
    const x = (0.1 + 0.8 * rand()) * canvas.width;
    sky.launch({
      key: PLATES[i % PLATES.length]!,
      x,
      y: (0.1 + 0.7 * rand()) * canvas.height,
      // three sizes only, so prints are shared
      r: [26, 34, 44][i % 3]! * dpr,
      fromX: x + (rand() - 0.5) * 40 * dpr,
      fromY: canvas.height,
      // staggered across a whole life, but all present in the middle of the run
      at: now - rand() * LIFE * 1000,
      travel: 1,
    });
  }
}
