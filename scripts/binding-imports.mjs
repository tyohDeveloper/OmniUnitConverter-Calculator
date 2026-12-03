// C-25 bindings check, as functions so tests can run it on fixtures (#34).
// Imports are read with the TypeScript scanner (ts.preProcessFile), not a regex
// (C-19): static, side-effect, type-only and dynamic imports, require() calls
// and export-from re-exports are found; comments and plain strings are not.
import ts from 'typescript';

/** Module specifiers a source file imports, in source order. */
export function importedSpecifiers(source) {
  return ts.preProcessFile(source, true, true).importedFiles.map((f) => f.fileName);
}

const isPackage = (specifier, pkg) => specifier === pkg || specifier.startsWith(`${pkg}/`);

/**
 * Compares a bindings manifest with the lockfile and the sources.
 * `sources` maps a repository-relative path to its text. Returns error strings.
 */
export function checkBindings(manifest, lock, sources) {
  const errors = [];
  const specifiers = new Map([...sources].map(([file, text]) => [file, importedSpecifiers(text)]));
  for (const binding of manifest.bindings) {
    for (const t of binding.targets) {
      const locked = lock.packages?.[`node_modules/${t.package}`];
      if (!locked) errors.push(`${binding.id}: ${t.package} is not in package-lock.json`);
      else {
        if (locked.version !== t.version) errors.push(`${binding.id}: locked ${t.package} ${locked.version}, manifest ${t.version}`);
        if (locked.integrity !== t.integrity) errors.push(`${binding.id}: ${t.package} integrity differs from the manifest`);
      }
      for (const f of t.importedBy) {
        if (!(specifiers.get(f) ?? []).includes(t.specifier)) errors.push(`${binding.id}: ${f} does not import ${t.specifier}`);
      }
      for (const [f, list] of specifiers) {
        if (!t.importedBy.includes(f) && list.some((s) => isPackage(s, t.package))) {
          errors.push(`${binding.id}: ${f} imports ${t.package} outside the bound path`);
        }
      }
    }
  }
  return errors;
}
