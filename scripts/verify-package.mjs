import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import ts from 'typescript';

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const api = JSON.parse(fs.readFileSync('api/public-api.json', 'utf8'));
const baseline = JSON.parse(fs.readFileSync('api/compatibility-baseline.json', 'utf8'));
const publicKinds = new Map(api.exports.map((entry) => [entry.name, entry.kind]));
for (const [name, kind] of Object.entries(baseline.exports)) {
  assert.equal(publicKinds.get(name), kind, `Existing public API removed or changed kind: ${name}`);
}
const esm = await import('../dist/index.js');
const cjs = createRequire(import.meta.url)('../dist/index.cjs');
const expected = api.exports
  .filter((entry) => entry.kind === 'value')
  .map((entry) => entry.name)
  .sort();
assert.deepEqual(Object.keys(esm).sort(), expected, 'ESM exports must match the public API');
assert.deepEqual(Object.keys(cjs).sort(), expected, 'CommonJS exports must match the public API');
assert(pkg.sideEffects.includes('**/*.css'), 'Bundlers must retain CSS side effects');
const [pack] = JSON.parse(
  execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { encoding: 'utf8' }),
);
const files = new Set(pack.files.map((file) => file.path));
for (const file of [
  'dist/index.js',
  'dist/index.cjs',
  'dist/index.d.ts',
  'dist/index.d.cts',
  'dist/polyui.css',
  'dist/tokens.css',
]) {
  assert(files.has(file), `${file} is missing from the package`);
}
assert(
  ![...files].some((file) => /(?:\.test\.|\.stories\.|\.env|node_modules)/.test(file)),
  'Development files must not ship',
);

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'polyui-consumer-'));
try {
  fs.mkdirSync(path.join(scratch, 'node_modules'));
  fs.symlinkSync(process.cwd(), path.join(scratch, 'node_modules', pkg.name));
  const consumers = ['consumer.mts', 'consumer.cts'].map((name) => path.join(scratch, name));
  for (const file of consumers) {
    fs.writeFileSync(
      file,
      "import { Button, CapsulePill, type ButtonProps } from 'polyui';\nconst props: ButtonProps = { children: 'Buy' };\nvoid [Button, CapsulePill, props];\n",
    );
  }
  const program = ts.createProgram(consumers, {
    noEmit: true,
    strict: true,
    skipLibCheck: false,
    types: [],
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
  });
  const diagnostics = ts.getPreEmitDiagnostics(program);
  assert.equal(
    diagnostics.length,
    0,
    ts.formatDiagnosticsWithColorAndContext(diagnostics, {
      getCanonicalFileName: (file) => file,
      getCurrentDirectory: () => scratch,
      getNewLine: () => '\n',
    }),
  );
} finally {
  fs.rmSync(scratch, { recursive: true, force: true });
}
console.log(
  `Package verified: ${expected.length} exports, ESM/CommonJS types, CSS, and packed file inventory.`,
);
