#!/usr/bin/env node
import { FixtureDataProvider } from '../../packages/providers';
import { runAnalogAnalysis } from '../../packages/workflows/analogWorkflow';
import { generateNarrative } from '../../packages/reports';

async function runSmoke() {
  const provider = new FixtureDataProvider({
    path: process.env.FIXTURE_DATA_DIR,
    screenshots: process.env.FIXTURE_SCREENSHOT_DIR,
  });
  const tickers = (process.env.SMOKE_TICKERS || 'AAPL,MSFT,TSLA').split(',');
  for (const symbol of tickers) {
    console.log(`\nSmoke: analyzing ${symbol}`);
    const report = await runAnalogAnalysis({ symbol, provider, useVision: false });
    console.log(generateNarrative(report));
    if (report.analogues.length === 0) {
      throw new Error(`No analogues found for ${symbol}`);
    }
  }
  console.log('\nSmoke tests passed.');
}

runSmoke().catch((err) => {
  console.error(err);
  process.exit(1);
});