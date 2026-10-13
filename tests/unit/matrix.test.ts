import { CAST, newJointMats, POSES, rigSolve, rigXf, rigXfM } from '@rubaru/art';
import { expect, it } from 'vitest';
import { mat, mul, parseTransform } from '../../packages/stage/src/render/matrix';

it('parses ordered SVG, CSS and pivoted transforms', () => {
  expect(parseTransform('translate(10 20) scale(2)')).toEqual([2, 0, 0, 2, 10, 20]);
  const m = parseTransform('rotate(90 10 20)')!;
  expect(m[4]).toBeCloseTo(30);
  expect(m[5]).toBeCloseTo(10);
  expect(parseTransform('translate3d(2px,3px,0) scaleX(0)')).toEqual([0, 0, 0, 1, 2, 3]);
  expect(parseTransform('none')).toBeNull();
  expect(parseTransform('matrix(1 0 0 1 2e1 -3)')).toEqual([1, 0, 0, 1, 20, -3]);
});
it('matrix multiplication safely aliases either input', () => {
  const a = [2, 0, 0, 2, 10, 20] as [number, number, number, number, number, number],
    b = [1, 0, 0, 1, 5, 6] as typeof a;
  expect(mul(a, a, b)).toEqual([2, 0, 0, 2, 20, 32]);
  expect(mat()).toEqual([1, 0, 0, 1, 0, 0]);
});
it('numeric rig matrices match SVG transforms for every character pose and view', () => {
  let worst = 0,
    count = 0;
  const X = newJointMats();
  for (const ch of Object.keys(CAST))
    for (const pz of Object.keys(POSES))
      for (const view of ['front', 'three', 'side', 'back'] as const) {
        const S = rigSolve(CAST[ch], { ...POSES[pz], view, packRot: 3, lanyard: 4 }, {});
        const strings = rigXf(S);
        rigXfM(S, X);
        for (const key of Object.keys(strings)) {
          const a = parseTransform(strings[key]) || [1, 0, 0, 1, 0, 0],
            b = (X as any)[key];
          for (let i = 0; i < 6; i++)
            worst = Math.max(worst, Math.abs(a[i] - b[i]) / (i >= 4 ? 1 : 0.02));
          count++;
        }
      }
  expect(count).toBeGreaterThan(1000);
  expect(worst).toBeLessThan(1.07);
  console.log('Rig transforms:', count, 'worst normalized error:', worst);
}, 15000);
