// Ported JS calls functions with fewer arguments than they declare (trailing params are optional by convention).
// This marks exactly those trailing parameters optional (`p?`), driven by TS2554 diagnostics. Run until it reports 0.
// node fix-arity.cjs <tsconfig.json>
const ts = require('/opt/node22/lib/node_modules/typescript');
const fs = require('fs'), path = require('path');
const cfgPath = path.resolve(process.argv[2]);
const cfg = ts.getParsedCommandLineOfConfigFile(cfgPath, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: d => console.error(d) });
let round = 0;
for (;;) {
  const prog = ts.createProgram(cfg.fileNames, cfg.options);
  const checker = prog.getTypeChecker();
  const edits = new Map(); // file -> Map(pos -> text)
  let n = 0;
  for (const sf of prog.getSourceFiles()) {
    if (sf.isDeclarationFile) continue;
    for (const d of prog.getSemanticDiagnostics(sf)) {
      if (d.code !== 2554) continue;
      const find = (node) => { if (d.start >= node.getStart(sf) && d.start < node.end) { if (ts.isCallExpression(node) || ts.isNewExpression(node)) last = node; ts.forEachChild(node, find); } };
      let last = null; ts.forEachChild(sf, find);
      if (!last) continue;
      const sig = checker.getResolvedSignature(last);
      const decl = sig && sig.declaration;
      if (!decl || !decl.parameters) continue;
      const argc = (last.arguments || []).length;
      decl.parameters.forEach((p, i) => {
        if (i < argc || p.questionToken || p.initializer || p.dotDotDotToken) return;
        const f = decl.getSourceFile().fileName;
        if (!edits.has(f)) edits.set(f, new Map());
        edits.get(f).set(p.name.end, '?'); n++;
      });
    }
  }
  round++;
  if (!n) { console.log('rounds', round, 'done'); break; }
  for (const [f, m] of edits) {
    let s = fs.readFileSync(f, 'utf8');
    for (const pos of [...m.keys()].sort((a, b) => b - a)) s = s.slice(0, pos) + m.get(pos) + s.slice(pos);
    fs.writeFileSync(f, s);
  }
  console.log('round', round, 'marked', n);
  if (round > 12) break;
}
