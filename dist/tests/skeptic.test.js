"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const skeptic_1 = require("../packages/agents/skeptic");
test('skeptic warns on low confidence and similarity', () => {
    const skeptic = new skeptic_1.Skeptic();
    const query = {
        priceGeometry: [],
        volatility: 0,
        volumeSignature: 0,
        movingAverageSlope: 0,
        relativeStrengthSlope: 0,
        confidence: 0.3,
    };
    const matches = [
        {
            record: {
                id: 'rec',
                symbol: 'X',
                startDate: '2020-01-01',
                endDate: '2020-01-30',
                features: query,
            },
            distance: 1,
            similarity: 0.2,
        },
    ];
    const pred = {
        mode: 'UNKNOWN',
        confidence: 0.2,
        supportCount: 1,
        totalAnalogues: 1,
    };
    const notes = skeptic.evaluate(query, matches, pred);
    expect(notes.length).toBeGreaterThan(0);
});
