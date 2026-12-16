import { webCryptoSha256Hex } from './lessonContent';
import type { MicrolearningBank } from './microlearning';

/**
 * A programme's microlearning bank packaged as a versioned, same-origin
 * content asset, outside the JavaScript graph, as lesson content is (owner
 * decision 2026-10-03: curriculum leaves the JavaScript graph). The bundle
 * keeps only this descriptor: the asset's path, its SHA-256, and the coverage
 * note Home shows before anything is read. `scripts/microlearning-content.mjs`
 * writes the asset and the descriptor from the authored bank and lists the
 * asset for offline use; a unit test fails when they are stale.
 */
export type MicrolearningPackageDescriptor = {
  readonly format: 'progresspal-microlearning-package';
  readonly formatVersion: 1;
  readonly path: string;
  readonly sha256: string;
  readonly coverageNote?: string;
};

/**
 * A packaged bank as a programme ships it (`ProgrammeContent.microlearningPackage`).
 * `load` reads the asset once, checks it against the recorded digest and keeps
 * it; it answers `null` when the asset cannot be read (offline and not cached,
 * missing) or is not the recorded one, so a caller fails closed, and a later
 * call tries again.
 */
export type MicrolearningPackage = {
  readonly coverageNote?: string;
  readonly load: () => Promise<MicrolearningBank | null>;
};

const descriptorPath =
  /^content\/microlearning\/[a-z0-9-]+\.[0-9a-f]{16}\.json$/;

export function createMicrolearningPackage(input: {
  readonly descriptor: MicrolearningPackageDescriptor;
  readonly loadText: (path: string) => Promise<string>;
  readonly sha256Hex?: (text: string) => Promise<string>;
}): MicrolearningPackage {
  const { descriptor } = input;

  if (
    descriptor.format !== 'progresspal-microlearning-package' ||
    descriptor.formatVersion !== 1 ||
    !descriptorPath.test(descriptor.path) ||
    !/^[0-9a-f]{64}$/.test(descriptor.sha256) ||
    !descriptor.path.includes(`.${descriptor.sha256.slice(0, 16)}.json`)
  ) {
    throw new Error('Not a microlearning package descriptor.');
  }

  const hash = input.sha256Hex ?? webCryptoSha256Hex;
  let kept: Promise<MicrolearningBank> | null = null;

  async function read(): Promise<MicrolearningBank> {
    const text = await input.loadText(descriptor.path);

    if ((await hash(text)) !== descriptor.sha256) {
      throw new Error(`${descriptor.path} is not the recorded bank.`);
    }
    const bank = JSON.parse(text) as MicrolearningBank;

    if (!Array.isArray(bank.sessions)) {
      throw new Error(`${descriptor.path} is not a microlearning bank.`);
    }

    return bank;
  }

  return {
    ...(descriptor.coverageNote === undefined
      ? {}
      : { coverageNote: descriptor.coverageNote }),
    load: () => {
      kept ??= read().catch((error: unknown) => {
        kept = null;
        throw error;
      });

      return kept.catch(() => null);
    },
  };
}
