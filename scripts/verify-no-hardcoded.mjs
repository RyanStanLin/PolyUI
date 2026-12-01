import fs from 'node:fs';
import path from 'node:path';

const COMPONENTS_DIR = path.resolve(process.cwd(), 'src/components');

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

const cssFiles = walk(COMPONENTS_DIR).filter((f) => f.endsWith('.css'));
const tsxFiles = walk(COMPONENTS_DIR).filter(
  (f) => f.endsWith('.tsx') && !f.endsWith('.stories.tsx') && !f.endsWith('.test.tsx'),
);
const violations = [];

// Validate the token graph as well as literal values. Component-local variables
// may be declared in CSS, computed style objects, or setProperty calls.
const sourceFiles = walk(path.resolve('src')).filter(
  (file) =>
    /\.(tsx?|css)$/.test(file) && !/(?:[/\\](?:stories|test)[/\\]|\.(?:test|stories)\.)/.test(file),
);
const definitions = new Set();
for (const file of sourceFiles) {
  const content = fs.readFileSync(file, 'utf8');
  for (const match of content.matchAll(/['"]?(--pk-[\w-]+)['"]?(?:\s+as\s+string)?\]?\s*:/g)) {
    definitions.add(match[1]);
  }
  for (const match of content.matchAll(/setProperty\(['"](--pk-[\w-]+)/g)) {
    definitions.add(match[1]);
  }
}
for (const file of sourceFiles) {
  const content = fs.readFileSync(file, 'utf8');
  for (const match of content.matchAll(/var\((--pk-[\w-]+)/g)) {
    if (!definitions.has(match[1])) {
      const line = content.slice(0, match.index).split('\n').length;
      violations.push(`${path.relative(process.cwd(), file)}:${line} undefined token ${match[1]}`);
    }
  }
}

const HEX_COLOR = /#[0-9a-fA-F]{3,8}\b/;
const RGB_LAB_COLOR = /\b(?:rgba?|hsla?|oklch|oklab|lab)\(/i;
const HARD_UNIT = /(?<![a-zA-Z0-9_-])(\d*\.?\d+)(px|rem|em|pt)\b/g;

for (const file of cssFiles) {
  const rel = path.relative(process.cwd(), file);
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');

  for (const rule of content.matchAll(/[^{}]+\{([^{}]*)\}/g)) {
    if (
      /border-radius:\s*var\(--pk-radius-max\)/.test(rule[1]) &&
      !/corner-shape:\s*round\b/.test(rule[1])
    ) {
      const line = content.slice(0, rule.index).split('\n').length;
      violations.push(`${rel}:${line} max radius must explicitly use corner-shape: round`);
    }
  }

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (
      !trimmed ||
      trimmed.startsWith('/*') ||
      trimmed.startsWith('*') ||
      trimmed.startsWith('@media') ||
      trimmed.startsWith('@container') ||
      trimmed.startsWith('@supports')
    ) {
      return;
    }

    const clean = trimmed.replace(/\/\*.*?\*\//g, '');

    if (HEX_COLOR.test(clean)) {
      violations.push(`${rel}:${idx + 1} hardcoded hex color -> ${clean}`);
    }
    if (RGB_LAB_COLOR.test(clean)) {
      violations.push(`${rel}:${idx + 1} hardcoded color function -> ${clean}`);
    }

    let match;
    HARD_UNIT.lastIndex = 0;
    while ((match = HARD_UNIT.exec(clean)) !== null) {
      const num = parseFloat(match[1]);
      if (num === 0) continue;
      violations.push(`${rel}:${idx + 1} hardcoded unit "${match[0]}" -> ${clean}`);
    }
  });
}

for (const file of tsxFiles) {
  const rel = path.relative(process.cwd(), file);
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');

  lines.forEach((line, idx) => {
    // Flag hardcoded inline style colors/units on JSX elements (skip SVG viewBox/coordinates)
    if (line.includes('style=') && (HEX_COLOR.test(line) || RGB_LAB_COLOR.test(line))) {
      violations.push(`${rel}:${idx + 1} hardcoded color in TSX style -> ${line.trim()}`);
    }
  });
}

if (violations.length > 0) {
  console.error('❌ Design token violations detected:');
  for (const v of violations) console.error('  -', v);
  process.exit(1);
}

console.log(
  `✅ Verified ${cssFiles.length} component CSS files, inline color checks in ${tsxFiles.length} TSX files, and all --pk-* token references.`,
);
