// ADR 0006 Decision 4 (RO-024): user-facing source never spells the product name; it reads the brand configuration.
import * as fs from 'fs';
import * as path from 'path';
import { brand } from '../brand';
import brandData from '../brand.json';

const appRoot = path.resolve(__dirname, '../../..');
const SCANNED = ['app', 'src'];
const BRAND_FILE = path.join(appRoot, 'src/shared/brand.json');
/** Identifiers ADR 0006 keeps unchanged until the owner instructs a rename: workspace packages and the DB file. */
const ALLOWED_IDENTIFIERS = [/@repone\//g, /\brepone\.db\b/g];

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === '__tests__' || entry.name === 'node_modules' ? [] : sourceFiles(full);
    return /\.(tsx?|jsx?|json)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

export function brandViolations(files: readonly string[], productName: string): string[] {
  const needle = new RegExp(productName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  return files.flatMap((file) => {
    if (path.resolve(file) === BRAND_FILE) return [];
    return fs
      .readFileSync(file, 'utf8')
      .split('\n')
      .flatMap((line, i) => {
        const stripped = ALLOWED_IDENTIFIERS.reduce((text, re) => text.replace(re, ''), line);
        return needle.test(stripped) ? [`${path.relative(appRoot, file)}:${i + 1}: ${line.trim()}`] : [];
      });
  });
}

describe('brand configuration (ADR 0006)', () => {
  it('exposes the display and short names from brand.json', () => {
    expect(brand.displayName).toBe(brandData.displayName);
    expect(brand.shortName).toBe(brandData.shortName);
    expect(brand.displayName.length).toBeGreaterThan(0);
    expect(Object.isFrozen(brand)).toBe(true);
  });

  it('the installed app name comes from the brand configuration', () => {
    const config = require('../../../app.config').default;
    expect(config.name).toBe(brand.displayName);
    expect(config.slug).toBe('repone'); // identifier, unchanged (ADR 0006 Decision 5)
    expect(config.scheme).toBe('repone');
  });

  it('no user-facing source under app/ or src/ spells the product name outside brand.json', () => {
    const files = SCANNED.flatMap((dir) => sourceFiles(path.join(appRoot, dir)));
    expect(files.length).toBeGreaterThan(20);
    expect(brandViolations(files, brand.displayName)).toEqual([]);
  });

  it('the guard catches a hardcoded name (negative control)', () => {
    const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'brand-guard-'));
    const bad = path.join(tmp, 'Title.tsx');
    fs.writeFileSync(bad, `export const title = 'Welcome to ${brand.displayName}';\nimport x from '@repone/rep-engine';\n`);
    try {
      expect(brandViolations([bad], brand.displayName)).toHaveLength(1);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
