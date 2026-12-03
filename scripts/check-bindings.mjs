// C-25: compare .architecture-bindings.json with package-lock.json and the source imports.
// Fails if a bound package's locked version or integrity differs from the manifest, if a
// listed importer does not import the specifier, or if any other source file imports the package.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(root, '.architecture-bindings.json'), 'utf8'));
const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
const errors = [];

const sourceFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(dir, e.name);
  return e.isDirectory() ? sourceFiles(p) : /\.(ts|tsx|mjs|js)$/.test(e.name) ? [p] : [];
});
const files = sourceFiles(path.join(root, 'client/src')).map((p) => path.relative(root, p).split(path.sep).join('/'));
const imports = (file, pkg) => new RegExp(`from\\s+['"]${pkg}(/[^'"]*)?['"]`).test(fs.readFileSync(path.join(root, file), 'utf8'));

for (const binding of manifest.bindings) {
  for (const t of binding.targets) {
    const locked = lock.packages?.[`node_modules/${t.package}`];
    if (!locked) errors.push(`${binding.id}: ${t.package} is not in package-lock.json`);
    else {
      if (locked.version !== t.version) errors.push(`${binding.id}: locked ${t.package} ${locked.version}, manifest ${t.version}`);
      if (locked.integrity !== t.integrity) errors.push(`${binding.id}: ${t.package} integrity differs from the manifest`);
    }
    for (const f of t.importedBy) {
      if (!files.includes(f) || !fs.readFileSync(path.join(root, f), 'utf8').includes(`'${t.specifier}'`)) errors.push(`${binding.id}: ${f} does not import ${t.specifier}`);
    }
    for (const f of files.filter((f) => !t.importedBy.includes(f) && imports(f, t.package))) errors.push(`${binding.id}: ${f} imports ${t.package} outside the bound path`);
  }
}

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Bindings match: ${manifest.bindings.length} binding(s) checked against package-lock.json and ${files.length} source files.`);
