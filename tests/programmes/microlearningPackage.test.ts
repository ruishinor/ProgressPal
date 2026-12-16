import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it, vi } from 'vitest';
import {
  ASSET_FOLDER,
  PACKAGED_BANKS,
  descriptorText,
  offlineWith,
  packageBank,
  // @ts-expect-error Node content script has no TypeScript declaration.
} from '../../scripts/microlearning-content.mjs';

import {
  createMicrolearningPackage,
  type MicrolearningBank,
  type MicrolearningPackageDescriptor,
} from '@/lib/domain';
import { cs50x2026Definition } from '@/programmes/cs50x-2026';
import { cs50Microlearning } from '@/programmes/cs50x-2026/microlearning';
import { validateProgrammeDefinition } from '@/programmes/definition';

const root = resolve(__dirname, '../..');
const read = (path: string) => readFileSync(resolve(root, path), 'utf8');

type Packaged = {
  descriptor: MicrolearningPackageDescriptor;
  path: string;
  sha256: string;
  text: string;
};

describe('the packaged CS50x bank', () => {
  const [entry] = PACKAGED_BANKS as {
    descriptor: string;
    programme: string;
    source: string;
  }[];
  const packaged = packageBank(cs50Microlearning, entry!.programme) as Packaged;

  it('is the authored bank, byte for byte, as the script writes it', () => {
    // Fails when the bank was edited and `node scripts/microlearning-content.mjs` not run.
    expect(entry!.source).toBe('src/programmes/cs50x-2026/microlearning.ts');
    expect(read(entry!.descriptor)).toBe(descriptorText(packaged.descriptor));
    expect(read(`public/${packaged.path}`)).toBe(packaged.text);
    expect(JSON.parse(packaged.text)).toEqual(cs50Microlearning);
    expect(
      readdirSync(resolve(root, 'public', ASSET_FOLDER as string)),
    ).toEqual([packaged.path.split('/').at(-1)]);
  });

  it('is listed for offline use, and the list keeps its layout', () => {
    const text = read('public/content/offline.json');
    const offline = JSON.parse(text) as { assets: string[] };

    expect(offline.assets).toContain(`/${packaged.path}`);
    expect(
      JSON.stringify(offlineWith(offline, [packaged.path]), null, 2) + '\n',
    ).toBe(text);
  });

  it('is what the programme ships, with no bank in the JavaScript graph', () => {
    const shipped = cs50x2026Definition.content.microlearningPackage;

    expect(shipped).toBeDefined();
    expect(shipped!.coverageNote).toBe(cs50Microlearning.coverageNote);
    expect(cs50x2026Definition.content.microlearning).toBeUndefined();
    // Only tests and the content script read the authored source.
    const programme = read('src/programmes/cs50x-2026/index.ts');
    expect(programme).not.toMatch(/from '\.\/microlearning'/);
    expect(programme).toMatch(/from '\.\/microlearningPackage\.json'/);
  });

  it('loads through the same-origin asset reader and checks the digest', async () => {
    await expect(shipped().load()).resolves.toEqual(cs50Microlearning);
  });

  const shipped = () => cs50x2026Definition.content.microlearningPackage!;
});

describe('a packaged bank', () => {
  const bank: MicrolearningBank = {
    sessions: cs50Microlearning.sessions.slice(0, 1),
  };
  const packaged = packageBank(bank, 'example') as Packaged;

  it('is read once, kept, and given back as authored', async () => {
    const loadText = vi.fn(async () => packaged.text);
    const source = createMicrolearningPackage({
      descriptor: packaged.descriptor,
      loadText,
    });

    await expect(source.load()).resolves.toEqual(bank);
    await expect(source.load()).resolves.toEqual(bank);
    expect(loadText).toHaveBeenCalledTimes(1);
    expect(loadText).toHaveBeenCalledWith(packaged.path);
  });

  it('fails closed on another text, then reads again next time', async () => {
    let text = packaged.text.replace('Sequence', 'Sekvens');
    const loadText = vi.fn(async () => text);
    const source = createMicrolearningPackage({
      descriptor: packaged.descriptor,
      loadText,
    });

    await expect(source.load()).resolves.toBeNull();
    text = packaged.text;
    await expect(source.load()).resolves.toEqual(bank);
    expect(loadText).toHaveBeenCalledTimes(2);
  });

  it('fails closed when the asset cannot be read', async () => {
    const source = createMicrolearningPackage({
      descriptor: packaged.descriptor,
      loadText: async () => {
        throw new Error('offline and not cached');
      },
    });

    await expect(source.load()).resolves.toBeNull();
  });

  it('refuses a descriptor that does not name its digest or lies outside its folder', () => {
    const descriptor = packaged.descriptor;

    for (const broken of [
      { ...descriptor, sha256: 'a'.repeat(64) },
      { ...descriptor, path: descriptor.path.replace('microlearning/', '') },
      { ...descriptor, formatVersion: 2 },
    ]) {
      expect(() =>
        createMicrolearningPackage({
          descriptor: broken as MicrolearningPackageDescriptor,
          loadText: async () => packaged.text,
        }),
      ).toThrow(/descriptor/);
    }
  });

  it('is shipped inline or packaged, not both', () => {
    expect(() =>
      validateProgrammeDefinition({
        ...cs50x2026Definition,
        content: {
          ...cs50x2026Definition.content,
          microlearning: cs50Microlearning,
        },
      }),
    ).toThrow(/inline or packaged, not both/);
  });
});
