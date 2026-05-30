#!/usr/bin/env node
import { FixtureDataProvider } from '../../packages/providers';
import { runAnalogAnalysis } from '../../packages/workflows/analogWorkflow';

async function main() {
  const args = process.argv.slice(2);
  let symbol: string | undefined;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--symbol' || args[i] === '-s') {
      symbol = args[i + 1];
      i++;
    }
  }
  if (!symbol) {
    console.error('Usage: analogdesk --symbol <TICKER>');
    process.exit(1);
  }
  const provider = new FixtureDataProvider({
    path: process.env.FIXTURE_DATA_DIR,
    screenshots: process.env.FIXTURE_SCREENSHOT_DIR,
  });
  const report = await runAnalogAnalysis({ symbol, provider, useVision: false });
  console.log(JSON.stringify(report, null, 2));
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});