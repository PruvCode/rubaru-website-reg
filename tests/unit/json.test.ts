import { expect, it } from 'vitest';
import { jsonScript } from '../../apps/web/src/lib/json';

it('prevents raw-text script termination while preserving collection values', () => {
  const value = {
    title: '</script><img src=x onerror=alert(1)>',
    text: 'Line\u2028break\u2029paragraph',
    nested: [{ copy: 'A < B' }],
  };
  const output = jsonScript(value);
  expect(output).not.toContain('<');
  expect(output).not.toContain('\u2028');
  expect(output).not.toContain('\u2029');
  expect(output).toContain('\\u003c/script>');
  expect(JSON.parse(output)).toEqual(value);
});
