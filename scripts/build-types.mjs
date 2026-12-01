import { copyFileSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { rollup } from 'rollup';
import { dts } from 'rollup-plugin-dts';
import ts from 'typescript';

// CSS is an explicit runtime entry, not a dependency of TypeScript declarations.
const entry = 'dist/index.d.ts';
for (const file of readdirSync('dist', { recursive: true }).filter((name) =>
  name.endsWith('.d.ts'),
)) {
  const target = path.join('dist', file);
  writeFileSync(target, readFileSync(target, 'utf8').replace(/^import ['"].*\.css['"];?\n/gm, ''));
}
const bundle = await rollup({
  input: entry,
  // Inline NumberFlow's declarations: its ESM declarations contain extensionless
  // internal imports that fail strict NodeNext consumers when left external.
  external: (id) => /^(?:react(?:\/|$)|@primer\/|clsx$)/.test(id),
  plugins: [
    {
      name: 'resolve-number-flow-declarations',
      resolveId(source, importer) {
        if (source === './plugins' && importer?.endsWith('/number-flow/dist/lite.d.ts')) {
          return path.join(path.dirname(importer), 'plugins/index.d.ts');
        }
      },
    },
    dts({
      respectExternal: true,
      compilerOptions: {
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        module: ts.ModuleKind.ESNext,
      },
    }),
  ],
});
await bundle.write({ file: 'dist/public.d.ts', format: 'es' });
await bundle.close();
renameSync('dist/public.d.ts', entry);
copyFileSync(entry, 'dist/index.d.cts');
copyFileSync('src/styles/tokens.css', 'dist/tokens.css');
