#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const providers_1 = require("../../packages/providers");
const analogWorkflow_1 = require("../../packages/workflows/analogWorkflow");
const reports_1 = require("../../packages/reports");
async function runSmoke() {
    const provider = new providers_1.FixtureDataProvider({
        path: process.env.FIXTURE_DATA_DIR,
        screenshots: process.env.FIXTURE_SCREENSHOT_DIR,
    });
    const tickers = (process.env.SMOKE_TICKERS || 'AAPL,MSFT,TSLA').split(',');
    for (const symbol of tickers) {
        console.log(`\nSmoke: analyzing ${symbol}`);
        const report = await (0, analogWorkflow_1.runAnalogAnalysis)({ symbol, provider, useVision: false });
        console.log((0, reports_1.generateNarrative)(report));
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
