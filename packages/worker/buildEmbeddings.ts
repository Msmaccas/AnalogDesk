import fs from 'fs';
import path from 'path';
import { FixtureDataProvider } from '../providers';
import { extractFeatures } from '../core/featureExtraction';
import { AnalogueRecord, OHLCV } from '../core/types';

/**
 * Build the embedding library from fixture OHLCV data. This script
 * scans the provided directory for CSV files, extracts features for
 * each ticker using a fixed window and computes simple forward return
 * statistics. The resulting array of AnalogueRecord objects is
 * written to `data/embeddings.json` relative to the project root.
 */
export async function buildEmbeddingLibrary(dir?: string): Promise<void> {
  const provider = new FixtureDataProvider({ path: dir });
  // If a directory is provided, resolve it relative to CWD. Otherwise use
  // the fixtures directory relative to the project root (not the compiled directory).
  const dataDir = dir
    ? path.resolve(dir)
    : path.resolve(process.cwd(), 'fixtures/data/ohlcv');
  const files = await fs.promises.readdir(dataDir);
  const records: AnalogueRecord[] = [];
  for (const file of files) {
    if (!file.endsWith('.csv')) continue;
    const symbol = path.basename(file, '.csv');
    const bars = await provider.getOHLCV(symbol);
    if (!bars || bars.length < 30) continue;
    const features = extractFeatures(bars);
    // Determine observation window (last 30 bars) and forward returns
    const slice = bars.slice(-30);
    const startDate = slice[0].date;
    const endDate = slice[slice.length - 1].date;
    // Compute forward returns relative to last close of slice
    const forward: NonNullable<AnalogueRecord['forwardReturns']> = {} as any;
    const horizons = { '1d': 1, '3d': 3, '5d': 5, '10d': 10 } as const;
    for (const key in horizons) {
      const idx = bars.length - 30 + horizons[key as keyof typeof horizons];
      if (idx < bars.length) {
        const base = bars[bars.length - 1].close;
        const future = bars[idx].close;
        forward[key as keyof typeof horizons] = base !== 0 ? (future - base) / base : 0;
      }
    }
    const record: AnalogueRecord = {
      id: `${symbol}-${startDate}-${endDate}`,
      symbol,
      startDate,
      endDate,
      features,
      forwardReturns: forward,
    };
    records.push(record);
  }
  // Persist to data/embeddings.json
  const outPath = path.resolve(__dirname, '../../data/embeddings.json');
  await fs.promises.mkdir(path.dirname(outPath), { recursive: true });
  await fs.promises.writeFile(outPath, JSON.stringify(records, null, 2), 'utf8');
  console.log(`Generated ${records.length} embedding records to ${outPath}`);
}

// Run if called directly
if (require.main === module) {
  buildEmbeddingLibrary(process.env.FIXTURE_DATA_DIR).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}