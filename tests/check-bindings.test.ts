import { describe, it, expect } from 'vitest';
// @ts-expect-error plain ES module without type declarations
import { checkBindings, importedSpecifiers } from '../scripts/binding-imports.mjs';

// C-25 bindings check (#34). Negative controls: each import form outside the
// bound path must fail, and forms that are not imports must not.
const BOUND = 'client/src/lib/temporal/temporal.ts';
const OTHER = 'client/src/lib/other.ts';
const manifest = { bindings: [{ id: 'BND-0001', targets: [{
  specifier: 'temporal-polyfill/full', package: 'temporal-polyfill', version: '1.0.3', integrity: 'sha512-x', importedBy: [BOUND],
}] }] };
const lock = { packages: { 'node_modules/temporal-polyfill': { version: '1.0.3', integrity: 'sha512-x' } } };
const boundSource = "import { Temporal } from 'temporal-polyfill/full';\nexport { Temporal };\n";
const run = (other: string, bound = boundSource) => checkBindings(manifest, lock, new Map([[BOUND, bound], [OTHER, other]]));

describe('importedSpecifiers', () => {
  it('finds every import form and skips comments and strings', () => {
    const source = [
      "// import 'commented'", "/* require('block') */", "import a from \"double/quoted\";", "import 'side-effect';",
      "import type { T } from 'type-only';", "const d = await import('dynamic');", "const r = require('required');",
      "export * from 're-exported';", "const s = 'plain-string';",
    ].join('\n');
    expect(importedSpecifiers(source)).toEqual(['double/quoted', 'side-effect', 'type-only', 'dynamic', 'required', 're-exported']);
  });
});

describe('checkBindings', () => {
  it('passes when only the bound path imports the package', () => {
    expect(run("export const x = 1;\n")).toEqual([]);
  });
  for (const [form, other] of [
    ['static import', "import { Temporal } from 'temporal-polyfill';"],
    ['subpath import', "import { Temporal } from 'temporal-polyfill/full';"],
    ['side-effect import', "import 'temporal-polyfill/global';"],
    ['dynamic import', "export const load = () => import('temporal-polyfill');"],
    ['require call', "const t = require('temporal-polyfill');"],
    ['re-export', "export { Temporal } from \"temporal-polyfill\";"],
  ]) {
    it(`fails on a ${form} outside the bound path`, () => {
      expect(run(other)).toEqual([`BND-0001: ${OTHER} imports temporal-polyfill outside the bound path`]);
    });
  }
  it('does not count a comment or a string as an import', () => {
    expect(run("// import 'temporal-polyfill'\nconst name = 'temporal-polyfill';\n")).toEqual([]);
  });
  it('accepts double quotes in the bound importer', () => {
    expect(run('', "import { Temporal } from \"temporal-polyfill/full\";\nexport { Temporal };\n")).toEqual([]);
  });
  it('fails when the bound importer only mentions the specifier in a comment', () => {
    expect(run('', "// import { Temporal } from 'temporal-polyfill/full';\nexport const Temporal = null;\n"))
      .toEqual([`BND-0001: ${BOUND} does not import temporal-polyfill/full`]);
  });
  it('fails on a lockfile version or integrity mismatch', () => {
    const drifted = { packages: { 'node_modules/temporal-polyfill': { version: '1.0.4', integrity: 'sha512-y' } } };
    expect(checkBindings(manifest, drifted, new Map([[BOUND, boundSource]]))).toEqual([
      'BND-0001: locked temporal-polyfill 1.0.4, manifest 1.0.3', 'BND-0001: temporal-polyfill integrity differs from the manifest',
    ]);
  });
});
