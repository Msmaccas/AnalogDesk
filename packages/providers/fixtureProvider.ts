import fs from "fs";
import path from "path";
import { DataProvider } from "./index";
import { OHLCV } from "../core/types";

/**
 * FixtureDataProvider loads market data from CSV files located in
 * a fixtures directory. Each ticker must correspond to a file named
 * `${ticker}.csv` under the configured directory. The CSV format
 * requires a header row with the columns: Date,Open,High,Low,Close,Volume.
 * Missing or invalid rows are skipped. All errors are swallowed and
 * logged to stderr to avoid breaking flows in the pipeline.
 */
export class FixtureDataProvider implements DataProvider {
  private readonly dataDir: string;
  private readonly screenshotDir?: string;

  /**
   * Create a new fixture provider.
   * @param options.path Path to directory containing CSV files. If not
   * provided, defaults to `fixtures/data/ohlcv` relative to project root.
   * @param options.screenshots Optional directory containing PNG/JPG
   * screenshots named `${ticker}.png`. If provided, will allow
   * getScreenshotPath() to resolve paths.
   */
  constructor(options: { path?: string; screenshots?: string } = {}) {
    // Resolve default path relative to project root rather than compiled directory.
    const defaultDataDir = path.resolve(process.cwd(), 'fixtures/data/ohlcv');
    this.dataDir = options.path
      ? path.resolve(options.path)
      : defaultDataDir;
    this.screenshotDir = options.screenshots
      ? path.resolve(options.screenshots)
      : undefined;
  }

  async getOHLCV(ticker: string): Promise<OHLCV[]> {
    const filePath = path.join(this.dataDir, `${ticker}.csv`);
    try {
      const content = await fs.promises.readFile(filePath, "utf8");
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
      const records: OHLCV[] = [];
      for (let i = 1; i < lines.length; i++) {
        const row = lines[i].split(/,|;|\t/);
        if (row.length < header.length) continue;
        const date = row[dateIdx]?.trim();
        const open = parseFloat(row[openIdx]);
        const high = parseFloat(row[highIdx]);
        const low = parseFloat(row[lowIdx]);
        const close = parseFloat(row[closeIdx]);
        const volume = parseFloat(row[volumeIdx]);
        if (
          !date ||
          Number.isNaN(open) ||
          Number.isNaN(high) ||
          Number.isNaN(low) ||
          Number.isNaN(close) ||
          Number.isNaN(volume)
        ) {
          continue;
        }
        records.push({ date, open, high, low, close, volume });
      }
      return records;
    } catch (err) {
      // log error to stderr but never throw
      console.error(
        `FixtureDataProvider: failed to load data for ${ticker}: ${err}`
      );
      return [];
    }
  }

  async getScreenshotPath(ticker: string): Promise<string | undefined> {
    if (!this.screenshotDir) return undefined;
    const extensions = [".png", ".jpg", ".jpeg", ".webp"];
    for (const ext of extensions) {
      const candidate = path.join(this.screenshotDir, `${ticker}${ext}`);
      try {
        await fs.promises.access(candidate, fs.constants.R_OK);
        return candidate;
      } catch {
        // ignore
      }
    }
    return undefined;
  }
}