// Declaration-level dependency graph of the prototype (all files concatenated in load order, resolved with the TypeScript checker).
// node analyze.cjs <srcDir> <out.json>
const ts = require('/opt/node22/lib/node_modules/typescript');
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const files = fs.readdirSync(dir).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
let text = '', ranges = [];
for (const f of files) { const s = fs.readFileSync(path.join(dir, f), 'utf8'); ranges.push({ f, start: text.length, end: text.length + s.length }); text += s + '\n'; }
const fileOf = pos => ranges.find(r => pos >= r.start && pos < r.end).f;
const NAME = 'all.js';
const host = ts.createCompilerHost({ allowJs: true, checkJs: false, target: ts.ScriptTarget.ES2022 });
const orig = host.getSourceFile;
host.getSourceFile = (n, l) => n === NAME ? ts.createSourceFile(NAME, text, ts.ScriptTarget.ES2022, true) : orig(n, l);
const prog = ts.createProgram([NAME], { allowJs: true, noLib: false, target: ts.ScriptTarget.ES2022, lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'] }, host);
const sf = prog.getSourceFile(NAME), checker = prog.getTypeChecker();

function topNames(st) {
  if (ts.isFunctionDeclaration(st) && st.name) return [st.name.text];
  if (ts.isVariableStatement(st)) return st.declarationList.declarations.filter(d => ts.isIdentifier(d.name)).map(d => d.name.text);
  return [];
}
const topDecl = new Map(); // declaration node -> statement index
const stmts = sf.statements.map((st, i) => ({ i, file: fileOf(st.getStart()), names: topNames(st), kind: ts.SyntaxKind[st.kind], start: st.getFullStart(), end: st.end }));
sf.statements.forEach((st, i) => {
  if (ts.isFunctionDeclaration(st)) topDecl.set(st, i);
  if (ts.isVariableStatement(st)) st.declarationList.declarations.forEach(d => topDecl.set(d, i));
});
const writes = [];
sf.statements.forEach((st, i) => {
  const uses = new Set();
  (function walk(n) {
    if (ts.isIdentifier(n)) {
      const p = n.parent;
      const isPropName = (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) || (ts.isMethodDeclaration(p) && p.name === n);
      if (!isPropName) {
        let sym = checker.getSymbolAtLocation(n);
        if (sym && ts.isShorthandPropertyAssignment(p)) sym = checker.getShorthandAssignmentValueSymbol(p);
        const d = sym && sym.valueDeclaration;
        if (d && topDecl.has(d)) {
          const j = topDecl.get(d);
          if (j !== i) uses.add(sf.statements[j] && topNames(sf.statements[j]).length ? n.text : n.text);
          // writes to another statement's binding
          if (j !== i && ts.isBinaryExpression(p) && p.left === n && p.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && p.operatorToken.kind <= ts.SyntaxKind.LastAssignment) writes.push({ in: stmts[i].names[0] || '#' + i, target: n.text });
          if (j !== i && (ts.isPrefixUnaryExpression(p) || ts.isPostfixUnaryExpression(p)) && (p.operator === ts.SyntaxKind.PlusPlusToken || p.operator === ts.SyntaxKind.MinusMinusToken)) writes.push({ in: stmts[i].names[0] || '#' + i, target: n.text });
        }
      }
    }
    ts.forEachChild(n, walk);
  })(st);
  stmts[i].uses = [...uses];
});
fs.writeFileSync(process.argv[3], JSON.stringify({ stmts, writes }, null, 1));
console.log('statements', stmts.length, 'cross-binding writes', writes.length);
writes.forEach(w => console.log('WRITE', w.in, '->', w.target));
stmts.filter(s => !s.names.length).forEach(s => console.log('ANON', s.file, s.kind, text.slice(s.start, s.start + 120).trim().replace(/\s+/g, ' ')));
