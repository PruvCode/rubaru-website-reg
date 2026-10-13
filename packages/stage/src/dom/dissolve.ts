import { sceneOf } from '../render/scene';
import { $q } from './refs';

export function setDissolve(root, sel, p) {
  const host = $q(root, sel); if (!host) return;
  if (host.__p === p) return; host.__p = p;
  const sc = sceneOf(root);
  if (sc && sc.dissolve(host, p)) return;           /* canvas wash: one batched path, no DOM writes */
  const rs = host.querySelectorAll('rect[data-t]');
  for (let i = 0; i < rs.length; i++) { const r = rs[i] as SVGElement; r.style.opacity = +(r.getAttribute('data-t') || 0) < p ? '1' : '0'; }
}
