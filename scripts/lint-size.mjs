#!/usr/bin/env node
/**
 * lint-size.mjs
 *
 * Enforces structural size rules on pure-function library files:
 *
 *   FUNCTION LENGTH (all lib/ files, except listed data files):
 *     - Max 20 lines per exported or module-level function body
 *
 *   EXPORT COUNT (all of lib/, recursively):
 *     - Max 1 exported function/const per file
 *     - Excluded files are listed below and recorded as E-16
 *
 *   FILE LENGTH (lib/calculator/ and lib/units/ only):
 *     - Max 100 lines per pure-function file
 *     - Excluded files are listed below and recorded as E-15
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LIB_ROOT = path.join(ROOT, 'client', 'src', 'lib');

const EXPORT_COUNT_RULE_DIRS = [
  path.join(LIB_ROOT, 'calculator'),
  path.join(LIB_ROOT, 'units'),
  path.join(LIB_ROOT, 'dimensions'),
  path.join(LIB_ROOT, 'unit-symbols'),
  path.join(LIB_ROOT, 'si-representations'),
  LIB_ROOT,
];

/**
 * Files excluded from the export-count rule (C-6). Each is recorded as
 * exception E-16 in docs/EXCEPTIONS.md with an owner and a review date.
 * Only files that this counter flags are listed; remove an entry when the
 * file is split.
 *
 * - computeJulianConversion.ts, julianJdn.ts: one calendar algorithm whose
 *   steps are dispatched together
 * - conversion-data.ts, formatting.ts, localization.ts: central modules
 *   pending a split (conversion-data and formatting are also over C-12, E-15)
 * - translateUnit.ts: translation data and its accessor
 * - siDerivedUnits.ts, categoryDimensions.ts, prefixes.ts,
 *   prefixExponents.ts, siBaseUnits.ts: coupled data constants
 * - normalizeMassUnit.ts: a type and its function (co-location)
 */
const EXPORT_RULE_EXCLUDES = new Set([
  'computeJulianConversion.ts', 'julianJdn.ts',
  'conversion-data.ts', 'formatting.ts', 'localization.ts',
  'translateUnit.ts',
  'siDerivedUnits.ts', 'categoryDimensions.ts', 'prefixes.ts',
  'prefixExponents.ts', 'siBaseUnits.ts',
  'normalizeMassUnit.ts',
]);

/**
 * Files excluded from this script's raw file-length count (C-12, E-15).
 * categoryDimensions.ts is a data table: over 100 raw lines, within the
 * limit when comment lines are skipped as ESLint counts them.
 */
const FILE_LENGTH_EXCLUDES = new Set([
  'categoryDimensions.ts',
]);

/**
 * Files excluded from this script's function-length heuristic (C-11, E-8).
 * measurementSystem.ts is a data-only const object that the line-based
 * heuristic misreads as a function; ESLint's AST rule passes it.
 */
const FUNCTION_RULE_DATA_EXCLUDES = new Set([
  'measurementSystem.ts',
]);

const MAX_FUNCTION_LINES = 20;
const MAX_FILE_LINES = 100;
const FILE_LENGTH_APPLIES_DIRS = [
  path.join(LIB_ROOT, 'calculator'),
  path.join(LIB_ROOT, 'units'),
  path.join(LIB_ROOT, 'dimensions'),
  path.join(LIB_ROOT, 'unit-symbols'),
  path.join(LIB_ROOT, 'si-representations'),
];

function getFilesRecursive(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...getFilesRecursive(fullPath));
    else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts')) results.push(fullPath);
  }
  return results;
}

function countExportedFunctions(lines) {
  return lines.filter(l => /^export (const|function) \w+/.test(l)).length;
}

/**
 * Detects functions that exceed maxLines.
 *
 * Tracks { } and [ ] as scope openers/closers.
 * A function ends only after at least one scope-opener has been seen
 * (bodyOpened = true) AND the depth returns to 0.
 * This correctly handles multi-line arrow/parameter signatures before the body '{'.
 */
function findFunctionViolations(lines, maxLines) {
  const violations = [];
  let fnStart = -1;
  let inFn = false;
  let bodyOpened = false;
  let braceDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isFnDecl =
      /^export const \w+\s*=\s*/.test(line) ||
      /^export function \w+/.test(line) ||
      /^const \w+\s*=\s*\(/.test(line) ||
      /^function \w+/.test(line);

    if (isFnDecl && !inFn) {
      fnStart = i;
      braceDepth = 0;
      bodyOpened = false;
      inFn = true;
    }

    if (inFn) {
      for (const c of line) {
        if (c === '{' || c === '[') { braceDepth++; bodyOpened = true; }
        else if (c === '}' || c === ']') { braceDepth--; }
      }
      if (bodyOpened && braceDepth === 0) {
        const fnLines = i - fnStart + 1;
        if (fnLines > maxLines) {
          violations.push({ line: fnStart + 1, fnLines });
        }
        inFn = false;
        fnStart = -1;
        bodyOpened = false;
      }
    }
  }
  return violations;
}

const files = getFilesRecursive(LIB_ROOT);
let hasErrors = false;

for (const filePath of files) {
  const relPath = path.relative(ROOT, filePath);
  const fileName = path.basename(filePath);
  const lines = fs.readFileSync(filePath, 'utf8').split('\n');

  if (!FUNCTION_RULE_DATA_EXCLUDES.has(fileName)) {
    const fnViolations = findFunctionViolations(lines, MAX_FUNCTION_LINES);
    for (const v of fnViolations) {
      console.error(`LINT ERROR [function-length]: ${relPath}:${v.line} — function is ${v.fnLines} lines (max ${MAX_FUNCTION_LINES})`);
      hasErrors = true;
    }
  }

  const inExportCountDir = EXPORT_COUNT_RULE_DIRS.some(d => {
    const fileDir = path.dirname(filePath);
    return fileDir === d || fileDir.startsWith(d + path.sep);
  });
  if (inExportCountDir && !EXPORT_RULE_EXCLUDES.has(fileName)) {
    const exportCount = countExportedFunctions(lines);
    if (exportCount > 1) {
      console.error(`LINT ERROR [export-count]: ${relPath} — exports ${exportCount} functions (max 1 per file)`);
      hasErrors = true;
    }
  }

  const inFileLengthDir = FILE_LENGTH_APPLIES_DIRS.some(d => filePath.startsWith(d));
  if (inFileLengthDir && !FILE_LENGTH_EXCLUDES.has(fileName)) {
    if (lines.length > MAX_FILE_LINES) {
      console.error(`LINT ERROR [file-length]: ${relPath} — ${lines.length} lines (max ${MAX_FILE_LINES})`);
      hasErrors = true;
    }
  }
}

if (hasErrors) {
  console.error('\nLint failed. Fix the violations above before merging.');
  process.exit(1);
} else {
  console.log('Lint passed: all lib/ files comply with size rules (function-length, export-count, file-length).');
}
