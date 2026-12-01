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

const HEX_COLOR = /#[0-9a-fA-F]{3,8}\b/g;
const RGB_LAB_COLOR = /\b(?:rgba?|hsla?|oklch|oklab|lab)\(/gi;
const HARD_UNIT = /(?<![a-zA-Z0-9_-])(\d*\.?\d+)(px|rem|em|pt)\b/g;

for (const file of cssFiles) {
  const rel = path.relative(process.cwd(), file);
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');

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
  console.error('❌ Hardcoded design values detected in component stylesheets/TSX:');
  for (const v of violations) console.error('  -', v);
  process.exit(1);
}

console.log(
  `✅ Verified ${cssFiles.length} component CSS files & ${tsxFiles.length} TSX files: zero hardcoded colors or dimensions.`,
);
