"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildEmbeddingLibrary = buildEmbeddingLibrary;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const providers_1 = require("../providers");
const featureExtraction_1 = require("../core/featureExtraction");
/**
 * Build the embedding library from fixture OHLCV data. This script
 * scans the provided directory for CSV files, extracts features for
 * each ticker using a fixed window and computes simple forward return
 * statistics. The resulting array of AnalogueRecord objects is
 * written to `data/embeddings.json` relative to the project root.
 */
async function buildEmbeddingLibrary(dir) {
    const provider = new providers_1.FixtureDataProvider({ path: dir });
    // If a directory is provided, resolve it relative to CWD. Otherwise use
    // the fixtures directory relative to the project root (not the compiled directory).
    const dataDir = dir
        ? path_1.default.resolve(dir)
        : path_1.default.resolve(process.cwd(), 'fixtures/data/ohlcv');
    const files = await fs_1.default.promises.readdir(dataDir);
    const records = [];
    for (const file of files) {
        if (!file.endsWith('.csv'))
            continue;
        const symbol = path_1.default.basename(file, '.csv');
        const bars = await provider.getOHLCV(symbol);
        if (!bars || bars.length < 30)
            continue;
        const features = (0, featureExtraction_1.extractFeatures)(bars);
        // Determine observation window (last 30 bars) and forward returns
        const slice = bars.slice(-30);
        const startDate = slice[0].date;
        const endDate = slice[slice.length - 1].date;
        // Compute forward returns relative to last close of slice
        const forward = {};
        const horizons = { '1d': 1, '3d': 3, '5d': 5, '10d': 10 };
        for (const key in horizons) {
            const idx = bars.length - 30 + horizons[key];
            if (idx < bars.length) {
                const base = bars[bars.length - 1].close;
                const future = bars[idx].close;
                forward[key] = base !== 0 ? (future - base) / base : 0;
            }
        }
        const record = {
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
    const outPath = path_1.default.resolve(__dirname, '../../data/embeddings.json');
    await fs_1.default.promises.mkdir(path_1.default.dirname(outPath), { recursive: true });
    await fs_1.default.promises.writeFile(outPath, JSON.stringify(records, null, 2), 'utf8');
    console.log(`Generated ${records.length} embedding records to ${outPath}`);
}
// Run if called directly
if (require.main === module) {
    buildEmbeddingLibrary(process.env.FIXTURE_DATA_DIR).catch((err) => {
        console.error(err);
        process.exit(1);
    });
}
