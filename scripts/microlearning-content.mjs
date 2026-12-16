// Microlearning content export.
//
// A programme's microlearning bank is authored in TypeScript beside the
// programme (`src/programmes/<programme>/microlearning.ts`) and type-checked
// there, but the application does not import it: this script packages it as
// a versioned, hash-named, same-origin content asset under
// `public/content/microlearning/`, as lesson content is (owner decision
// 2026-10-03: curriculum leaves the JavaScript graph). It writes the asset,
// the small descriptor the programme bundles (path, SHA-256, coverage note),
// and the asset's entry in the offline list. The asset text is the bank's
// JSON, byte for byte; its digest is checked again when it is read.
//
//   node scripts/microlearning-content.mjs           writes
//   node scripts/microlearning-content.mjs --check   fails when anything is stale
//
// `tests/programmes/microlearningPackage.test.ts` runs the same comparison in
// the unit stage, so a bank edited without re-running this script fails there.

import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const PACKAGED_BANKS = Object.freeze([
  Object.freeze({
    programme: 'cs50x-2026',
    source: 'src/programmes/cs50x-2026/microlearning.ts',
    exportName: 'cs50Microlearning',
    descriptor: 'src/programmes/cs50x-2026/microlearningPackage.json',
  }),
]);

export const ASSET_FOLDER = 'content/microlearning';
const OFFLINE_LIST = 'public/content/offline.json';

/** The asset and descriptor of one bank, computed and not written. */
export function packageBank(bank, programme) {
  const text = JSON.stringify(bank);
  const sha256 = createHash('sha256').update(text, 'utf8').digest('hex');
  const path = `${ASSET_FOLDER}/${programme}.${sha256.slice(0, 16)}.json`;
  const descriptor = {
    format: 'progresspal-microlearning-package',
    formatVersion: 1,
    path,
    sha256,
    ...(bank.coverageNote === undefined
      ? {}
      : { coverageNote: bank.coverageNote }),
  };

  return { descriptor, path, sha256, text };
}

/** The descriptor file's text, formatted as the repository formats JSON. */
export function descriptorText(descriptor) {
  return JSON.stringify(descriptor, null, 2) + '\n';
}

/** The offline list with exactly these packaged banks. */
export function offlineWith(offline, paths) {
  return {
    ...offline,
    assets: [
      ...offline.assets.filter(
        (entry) => !entry.startsWith(`/${ASSET_FOLDER}/`),
      ),
      ...paths.map((path) => `/${path}`),
    ].sort(),
  };
}

async function main() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const check = process.argv.includes('--check');
  const outputs = [];
  const packaged = [];

  for (const entry of PACKAGED_BANKS) {
    const module = await import(
      pathToFileURL(resolve(root, entry.source)).href
    );
    const bank = module[entry.exportName];

    if (bank === undefined || !Array.isArray(bank.sessions)) {
      throw new Error(`${entry.source} has no bank named ${entry.exportName}.`);
    }
    const result = packageBank(bank, entry.programme);

    packaged.push(result);
    outputs.push(['public/' + result.path, result.text]);
    outputs.push([entry.descriptor, descriptorText(result.descriptor)]);
  }

  const offlinePath = resolve(root, OFFLINE_LIST);
  const offline = offlineWith(
    JSON.parse(readFileSync(offlinePath, 'utf8')),
    packaged.map((result) => result.path),
  );
  // The offline list keeps its existing layout: one asset per line.
  outputs.push([OFFLINE_LIST, JSON.stringify(offline, null, 2) + '\n']);

  const folder = resolve(root, 'public', ASSET_FOLDER);
  const expected = new Set(
    packaged.map((result) => result.path.split('/').at(-1)),
  );
  if (existsSync(folder)) {
    for (const name of readdirSync(folder)) {
      if (expected.has(name)) continue;
      if (!/^[a-z0-9-]+\.[0-9a-f]{16}\.json$/.test(name)) {
        throw new Error(`Unknown file in ${ASSET_FOLDER}: ${name}`);
      }
      if (check) throw new Error(`Stale packaged bank: ${name}`);
      unlinkSync(resolve(folder, name));
    }
  }

  for (const [path, text] of outputs) {
    const destination = resolve(root, path);

    if (check) {
      if (
        !existsSync(destination) ||
        readFileSync(destination, 'utf8') !== text
      ) {
        throw new Error(`Stale or missing packaged bank output: ${path}`);
      }
    } else {
      mkdirSync(dirname(destination), { recursive: true });
      writeFileSync(destination, text);
    }
  }
  console.log(
    JSON.stringify({
      check,
      banks: packaged.map(({ path, sha256 }) => ({ path, sha256 })),
    }),
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main();
}
