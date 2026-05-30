"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const featureExtraction_1 = require("../packages/core/featureExtraction");
test('extractFeatures computes basic metrics correctly', () => {
    const bars = [
        { date: '2020-01-01', open: 10, high: 12, low: 9, close: 11, volume: 100 },
        { date: '2020-01-02', open: 11, high: 13, low: 10, close: 12, volume: 120 },
        { date: '2020-01-03', open: 12, high: 14, low: 11, close: 13, volume: 80 },
    ];
    const f = (0, featureExtraction_1.extractFeatures)(bars, 3);
    // price geometry should be [0, 1/11, 2/11]
    expect(f.priceGeometry.length).toBe(3);
    expect(f.priceGeometry[0]).toBeCloseTo(0);
    expect(f.priceGeometry[1]).toBeCloseTo((12 - 11) / 11);
    expect(f.priceGeometry[2]).toBeCloseTo((13 - 11) / 11);
    // volatility positive
    expect(f.volatility).toBeGreaterThan(0);
    // volume signature in [0,1]
    expect(f.volumeSignature).toBeGreaterThanOrEqual(0);
    expect(f.volumeSignature).toBeLessThanOrEqual(1);
    // confidence should equal 1 because we have full window
    expect(f.confidence).toBe(1);
});
