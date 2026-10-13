// rigXfM must match rigXf (parsed) for every pose, character and view, to within the strings' 0.1 rounding.
import { CAST, POSES, rigSolve, rigXf, rigXfM, newJointMats } from '@rubaru/art';
import { parseTransform } from '../../packages/stage/src/render/matrix';
let worst = 0, n = 0, where = '';
const X = newJointMats();
for (const ch of Object.keys(CAST)) for (const pz of Object.keys(POSES)) for (const view of ['front', 'three', 'side', 'back'] as const) {
  const S = rigSolve(CAST[ch], { ...POSES[pz], view, packRot: 3, lanyard: 4 }, {});
  const A = rigXf(S); rigXfM(S, X);
  for (const k of Object.keys(A)) {
    const m = parseTransform(A[k]) || [1, 0, 0, 1, 0, 0];
    const q = (X as any)[k];
    for (let i = 0; i < 6; i++) { const d = Math.abs(m[i] - q[i]) / (i >= 4 ? 1 : 0.02); if (d > worst) { worst = d; where = ch + ' ' + pz + ' ' + view + ' ' + k + ' ' + i + ' ' + m[i] + ' vs ' + q[i]; } }
    n++;
  }
}
console.log('compared', n, 'joint transforms; worst normalised error', worst.toFixed(3), where);
