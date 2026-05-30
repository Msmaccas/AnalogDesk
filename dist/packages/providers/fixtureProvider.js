"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FixtureDataProvider = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
/**
 * FixtureDataProvider loads market data from CSV files located in
 * a fixtures directory. Each ticker must correspond to a file named
 * `${ticker}.csv` under the configured directory. The CSV format
 * requires a header row with the columns: Date,Open,High,Low,Close,Volume.
 * Missing or invalid rows are skipped. All errors are swallowed and
 * logged to stderr to avoid breaking flows in the pipeline.
 */
class FixtureDataProvider {
    /**
     * Create a new fixture provider.
     * @param options.path Path to directory containing CSV files. If not
     * provided, defaults to `fixtures/data/ohlcv` relative to project root.
     * @param options.screenshots Optional directory containing PNG/JPG
     * screenshots named `${ticker}.png`. If provided, will allow
     * getScreenshotPath() to resolve paths.
     */
    constructor(options = {}) {
        // Resolve default path relative to project root rather than compiled directory.
        const defaultDataDir = path_1.default.resolve(process.cwd(), 'fixtures/data/ohlcv');
        this.dataDir = options.path
            ? path_1.default.resolve(options.path)
            : defaultDataDir;
        this.screenshotDir = options.screenshots
            ? path_1.default.resolve(options.screenshots)
            : undefined;
    }
    async getOHLCV(ticker) {
        var _a;
        const filePath = path_1.default.join(this.dataDir, `${ticker}.csv`);
        try {
            const content = await fs_1.default.promises.readFile(filePath, "utf8");
            const lines = content.trim().split(/\r?\n/);
            if (lines.length < 2) {
                return [];
            }
            const header = lines[0].split(/,|;|\t/).map((h) => h.trim().toLowerCase());
            const dateIdx = header.indexOf("date");
            const openIdx = header.indexOf("open");
            const highIdx = header.indexOf("high");
            const lowIdx = header.indexOf("low");
            const closeIdx = header.indexOf("close");
            const volumeIdx = header.indexOf("volume");
            const records = [];
            for (let i = 1; i < lines.length; i++) {
                const row = lines[i].split(/,|;|\t/);
                if (row.length < header.length)
                    continue;
                const date = (_a = row[dateIdx]) === null || _a === void 0 ? void 0 : _a.trim();
                const open = parseFloat(row[openIdx]);
                const high = parseFloat(row[highIdx]);
                const low = parseFloat(row[lowIdx]);
                const close = parseFloat(row[closeIdx]);
                const volume = parseFloat(row[volumeIdx]);
                if (!date ||
                    Number.isNaN(open) ||
                    Number.isNaN(high) ||
                    Number.isNaN(low) ||
                    Number.isNaN(close) ||
                    Number.isNaN(volume)) {
                    continue;
                }
                records.push({ date, open, high, low, close, volume });
            }
            return records;
        }
        catch (err) {
            // log error to stderr but never throw
            console.error(`FixtureDataProvider: failed to load data for ${ticker}: ${err}`);
            return [];
        }
    }
    async getScreenshotPath(ticker) {
        if (!this.screenshotDir)
            return undefined;
        const extensions = [".png", ".jpg", ".jpeg", ".webp"];
        for (const ext of extensions) {
            const candidate = path_1.default.join(this.screenshotDir, `${ticker}${ext}`);
            try {
                await fs_1.default.promises.access(candidate, fs_1.default.constants.R_OK);
                return candidate;
            }
            catch {
                // ignore
            }
        }
        return undefined;
    }
}
exports.FixtureDataProvider = FixtureDataProvider;
