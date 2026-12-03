// C-25: compare .architecture-bindings.json with package-lock.json and the source imports.
// Fails if a bound package's locked version or integrity differs from the manifest, if a
// listed importer does not import the specifier, or if any other source file imports the
// package. The checks are in binding-imports.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { checkBindings } from './binding-imports.mjs';

const root = process.cwd();
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sourceFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(dir, e.name);
  return e.isDirectory() ? sourceFiles(p) : /\.(ts|tsx|mjs|js)$/.test(e.name) ? [p] : [];
});
const sources = new Map(sourceFiles(path.join(root, 'client/src')).map((p) =>
  [path.relative(root, p).split(path.sep).join('/'), fs.readFileSync(p, 'utf8')]));
const manifest = readJson('.architecture-bindings.json');
const errors = checkBindings(manifest, readJson('package-lock.json'), sources);

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Bindings match: ${manifest.bindings.length} binding(s) checked against package-lock.json and ${sources.size} source files.`);
