/**
 * Runs ptrn's `validate_code` rules over every component file and stylesheet in src/, against the catalog of the
 * installed @ptrn/react, so the check always matches the version the app builds with. Exits 1 on any error; warnings
 * are printed but pass.
 *
 * Run with `npm run check:ptrn`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { loadProjectCatalog, validateCode } from '@ptrn/mcp';

const SRC = path.resolve(import.meta.dirname, '../src');
const { catalog, file } = loadProjectCatalog(SRC);

const all = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).sort();
const files = all.filter((name) => name.endsWith('.tsx'));
const stylesheets = all.filter((name) => name.endsWith('.css'));

let errors = 0;
let warnings = 0;

for (const name of [...files, ...stylesheets]) {
    const language = name.endsWith('.css') ? 'css' : 'tsx';
    const { issues } = validateCode(catalog, readFileSync(path.join(SRC, name), 'utf8'), { language });
    for (const issue of issues) {
        if (issue.severity === 'error') errors++;
        else warnings++;
        const where = `src/${name}:${issue.line}:${issue.column}`;
        console.log(
            `${where}  ${issue.severity} ${issue.rule}: ${issue.message}${issue.fix ? `\n    fix: ${issue.fix}` : ''}`,
        );
    }
}

const source = file ? path.relative(process.cwd(), file) : 'the catalog built into @ptrn/mcp';
console.log(
    `\nChecked ${files.length} TSX files and ${stylesheets.length} stylesheets against @ptrn/react ${catalog.meta.version} (${source}): ${errors} errors, ${warnings} warnings.`,
);
process.exit(errors ? 1 : 0);
