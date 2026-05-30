"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const failureTaxonomist_1 = require("../packages/agents/failureTaxonomist");
test('taxonomist classifies failure based on negative slopes', () => {
    const taxonomist = new failureTaxonomist_1.FailureTaxonomist();
    const query = {
        priceGeometry: [],
        volatility: 0.05,
        volumeSignature: 0.6,
        movingAverageSlope: -0.2,
        relativeStrengthSlope: -0.1,
        confidence: 1,
    };
    const analogues = [];
    const pred = taxonomist.analyse(query, analogues);
    expect(pred.mode).toBe('FALSE_LEADER');
    expect(pred.confidence).toBeGreaterThan(0);
});
