import { OHLCV } from "../core/types";

/**
 * DataProvider is an abstraction over sources of market data. Providers
 * are responsible for retrieving OHLCV time series for tickers and,
 * optionally, paths to screenshot images representing the chart. All
 * providers return unknown or low‑confidence states when data is
 * incomplete or unavailable. Implementations must be resilient to
 * malformed input, missing files and other hostile conditions.
 */
export interface DataProvider {
  /**
   * Fetches OHLCV data for a given ticker symbol. Returns an array of
   * records ordered chronologically (oldest first). When the provider
   * cannot find data for a ticker or the data is incomplete, it
   * returns an empty array. Errors should be handled internally and
   * never thrown to callers.
   *
   * @param ticker The stock or instrument symbol.
   */
  getOHLCV(ticker: string): Promise<OHLCV[]>;

  /**
   * Returns the absolute filesystem path to a screenshot for a given
   * ticker, if available. When no screenshot exists this method
   * returns undefined. Screenshots may be used by the vision module
   * to infer additional features. Implementations should not attempt
   * any image processing here.
   *
   * @param ticker The ticker symbol to retrieve a screenshot for.
   */
  getScreenshotPath?(ticker: string): Promise<string | undefined>;
}

export { FixtureDataProvider } from "./fixtureProvider";