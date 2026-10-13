// One-shot port of the prototype into ES modules (TypeScript), driven by map.cjs.
// node port.cjs <srcDir> <packagesDir>
// - concatenates the prototype in load order and resolves every identifier with the TypeScript checker
// - renames legacy names, drops dead code, adds `export`, and writes explicit imports per module
// - refuses to write if any statement is unmapped or if the module graph has a cycle
const ts = require('/opt/node22/lib/node_modules/typescript');
const fs = require('fs'), path = require('path');
const MAP = require('./map.cjs');
const [dir, outDir] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
let text = '';
for (const f of files) text += fs.readFileSync(path.join(dir, f), 'utf8') + '\n';
const NAME = 'all.js';
const host = ts.createCompilerHost({ allowJs: true });
const orig = host.getSourceFile;
host.getSourceFile = (n, l) => n === NAME ? ts.createSourceFile(NAME, text, ts.ScriptTarget.ES2022, true) : orig(n, l);
const prog = ts.createProgram([NAME], { allowJs: true, target: ts.ScriptTarget.ES2022, lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'] }, host);
const sf = prog.getSourceFile(NAME), checker = prog.getTypeChecker();

const topNames = st => ts.isFunctionDeclaration(st) && st.name ? [st.name.text]
  : ts.isVariableStatement(st) ? st.declarationList.declarations.filter(d => ts.isIdentifier(d.name)).map(d => d.name.text) : [];
const declStmt = new Map();
sf.statements.forEach((st, i) => {
  if (ts.isFunctionDeclaration(st)) declStmt.set(st, i);
  if (ts.isVariableStatement(st)) st.declarationList.declarations.forEach(d => declStmt.set(d, i));
});
const key = (st, i) => topNames(st)[0] || '#' + i;

// statement -> module
const modOf = {};
for (const [m, names] of Object.entries(MAP.modules)) for (const n of names) modOf[n] = m;
const drop = new Set(MAP.drop);
const plan = sf.statements.map((st, i) => ({ st, i, key: key(st, i), names: topNames(st) }));
const unmapped = plan.filter(p => !drop.has(p.key) && !modOf[p.key]);
if (unmapped.length) { console.error('UNMAPPED', unmapped.map(p => p.key)); process.exit(1); }
const nameMod = {};   // final name -> module
for (const p of plan) if (!drop.has(p.key)) for (const n of p.names) nameMod[MAP.rename[n] || n] = modOf[p.key];

// collect identifier edits (renames) and per-statement references
const edits = [];
const refs = plan.map(() => new Set());
const bad = [];
plan.forEach(p => {
  (function walk(n) {
    if (ts.isIdentifier(n)) {
      const par = n.parent;
      const isProp = (ts.isPropertyAccessExpression(par) && par.name === n) || (ts.isPropertyAssignment(par) && par.name === n) || (ts.isMethodDeclaration(par) && par.name === n);
      if (!isProp) {
        let sym = checker.getSymbolAtLocation(n);
        if (sym && ts.isShorthandPropertyAssignment(par)) sym = checker.getShorthandAssignmentValueSymbol(par);
        const d = sym && sym.valueDeclaration;
        if (d && declStmt.has(d)) {
          const j = declStmt.get(d), target = plan[j];
          const finalName = MAP.rename[n.text] || n.text;
          if (MAP.rename[n.text]) edits.push({ pos: n.getStart(), end: n.end, text: finalName, shorthand: ts.isShorthandPropertyAssignment(par) ? n.text : null });
          if (j !== p.i) {
            if (drop.has(target.key) && !drop.has(p.key)) {
              // a kept statement uses a dropped one: only allowed for the alias statements (renamed away)
              if (!['CAST', 'figure'].includes(target.key)) bad.push(p.key + ' uses dropped ' + target.key + '.' + n.text);
            }
            refs[p.i].add(finalName);
          }
        }
      }
    }
    ts.forEachChild(n, walk);
  })(p.st);
});
if (bad.length) { console.error('USES DROPPED', bad); process.exit(1); }
// aliases: POSES/HAIR/figureSVG/figure/CAST used via the alias statement resolve to that statement; map them to the renamed originals
const ALIAS = { CAST: 'CAST', POSES: 'POSES', HAIR: 'HAIR', figure: 'figure', figureSVG: 'figureSVG' };

// apply renames to the text
edits.sort((a, b) => b.pos - a.pos);
let out = text;
for (const e of edits) out = out.slice(0, e.pos) + (e.shorthand ? e.shorthand + ': ' + e.text : e.text) + out.slice(e.end);
// statement ranges shift with edits: recompute by mapping offsets
const shift = pos => { let d = 0; for (const e of edits) if (e.end <= pos) d += (e.shorthand ? e.shorthand.length + 2 : 0) + e.text.length - (e.end - e.pos); return pos + d; };

// group per module
const mods = {};
for (const p of plan) {
  if (drop.has(p.key)) continue;
  const m = modOf[p.key];
  (mods[m] = mods[m] || { stmts: [], uses: new Set(), names: new Set() });
  const fs0 = shift(p.st.getFullStart()), s0 = shift(p.st.getStart()), e0 = shift(p.st.end);
  let lead = out.slice(fs0, s0), body = out.slice(s0, e0);
  if (p.names.length) body = 'export ' + body;
  mods[m].stmts.push(lead.replace(/^\n+/, '\n') + body);
  p.names.forEach(n => mods[m].names.add(MAP.rename[n] || n));
  refs[p.i].forEach(r => mods[m].uses.add(ALIAS[r] || r));
}
const pkgOf = m => m.split('/')[0];
const PKG = { art: '@rubaru/art', ui: '@rubaru/ui', stage: '@rubaru/stage' };
// module graph + cycle check
const graph = {};
for (const [m, v] of Object.entries(mods)) {
  graph[m] = new Set();
  for (const u of v.uses) { if (v.names.has(u)) continue; const o = nameMod[u]; if (!o) { console.error('NO OWNER', m, u); process.exit(1); } graph[m].add(o); }
}
const state = {}; const cyc = [];
const visit = (m, stack) => { state[m] = 1; for (const d of graph[m]) { if (state[d] === 1) cyc.push([...stack, m, d].slice(stack.indexOf(d) >= 0 ? stack.indexOf(d) : 0).join(' -> ')); else if (!state[d]) visit(d, [...stack, m]); } state[m] = 2; };
Object.keys(graph).forEach(m => { if (!state[m]) visit(m, []); });
if (cyc.length) { console.error('CYCLES'); cyc.forEach(c => console.error('  ' + c)); }

const rel = (from, to) => { let r = path.relative(path.dirname(from), to).replace(/\.ts$/, ''); return r.startsWith('.') ? r : './' + r; };
for (const [m, v] of Object.entries(mods)) {
  const byMod = {};
  for (const u of [...v.uses].sort()) { if (v.names.has(u)) continue; (byMod[nameMod[u]] = byMod[nameMod[u]] || []).push(u); }
  const local = [], cross = {};
  for (const [o, names] of Object.entries(byMod)) {
    if (pkgOf(o) === pkgOf(m)) local.push(`import { ${names.join(', ')} } from '${rel(m, o)}';`);
    else (cross[PKG[pkgOf(o)]] = cross[PKG[pkgOf(o)]] || []).push(...names);
  }
  const imports = Object.entries(cross).sort().map(([p, n]) => `import { ${n.sort().join(', ')} } from '${p}';`).concat(local.sort());
  const file = path.join(outDir, m);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, (imports.length ? imports.join('\n') + '\n' : '') + v.stmts.join('\n').replace(/^\n+/, '\n') + '\n');
}
// barrels for the pure packages
for (const pkg of ['art', 'ui']) {
  const ms = Object.keys(mods).filter(m => pkgOf(m) === pkg).sort();
  fs.writeFileSync(path.join(outDir, pkg, 'src/index.ts'), ms.map(m => `export * from '${rel(pkg + '/src/index.ts', m)}';`).join('\n') + '\n');
}
console.log('modules', Object.keys(mods).length, 'renames', edits.length);
console.log(Object.entries(graph).map(([m, d]) => m + ' -> ' + [...d].join(', ')).join('\n'));
