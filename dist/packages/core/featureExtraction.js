"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractFeatures = extractFeatures;
/**
 * Extracts a feature vector from a series of OHLCV bars.
 *
 * The algorithm is intentionally simple and transparent: it normalises prices
 * to percentage changes, estimates volatility from log returns, computes
 * average volume relative to peak volume, approximates the moving‑average
 * slope by comparing the first and second halves of the window, and
 * calculates a linear trend slope as a proxy for relative strength.
 *
 * When the series is shorter than the requested window, confidence is
 * reduced proportionally.
 */
function extractFeatures(bars, windowSize = 30) {
    if (!bars || bars.length === 0) {
        return {
            priceGeometry: [],
            volatility: NaN,
            volumeSignature: NaN,
            movingAverageSlope: NaN,
            relativeStrengthSlope: NaN,
            confidence: 0,
        };
    }
    // Select last windowSize bars; if less, use entire series.
    const slice = bars.slice(-windowSize);
    const n = slice.length;
    // Price geometry: percentage change from first close
    const firstClose = slice[0].close;
    const priceGeometry = slice.map((bar) => {
        return firstClose !== 0 ? (bar.close - firstClose) / firstClose : 0;
    });
    // Volatility: standard deviation of returns
    let returns = [];
    for (let i = 1; i < slice.length; i++) {
        const prev = slice[i - 1].close;
        const curr = slice[i].close;
        const ret = prev !== 0 ? (curr - prev) / prev : 0;
        returns.push(ret);
    }
    const meanRet = returns.reduce((a, b) => a + b, 0) / (returns.length || 1);
    const varRet = returns
        .map((r) => (r - meanRet) * (r - meanRet))
        .reduce((a, b) => a + b, 0) / (returns.length || 1);
    const volatility = Math.sqrt(varRet);
    // Volume signature: mean volume relative to max volume in slice
    const volumes = slice.map((b) => b.volume);
    const maxVol = Math.max(...volumes, 1);
    const meanVol = volumes.reduce((a, b) => a + b, 0) / volumes.length;
    const volumeSignature = meanVol / maxVol;
    // Moving average slope: difference between mean of first half and second half
    const half = Math.floor(n / 2);
    const firstHalfAvg = slice.slice(0, half).reduce((sum, b) => sum + b.close, 0) / (half || 1);
    const secondHalfAvg = slice.slice(half).reduce((sum, b) => sum + b.close, 0) / (n - half || 1);
    const movingAverageSlope = firstHalfAvg !== 0 ? (secondHalfAvg - firstHalfAvg) / Math.abs(firstHalfAvg) : 0;
    // Relative strength slope: simple linear regression slope on price geometry
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumXX = 0;
    for (let i = 0; i < priceGeometry.length; i++) {
        const x = i;
        const y = priceGeometry[i];
        sumX += x;
        sumY += y;
        sumXY += x * y;
        sumXX += x * x;
    }
    const denom = priceGeometry.length * sumXX - sumX * sumX;
    const slope = denom !== 0 ? (priceGeometry.length * sumXY - sumX * sumY) / denom : 0;
    // Confidence: ratio of available bars to requested window
    const confidence = Math.min(1, n / windowSize);
    return {
        priceGeometry,
        volatility,
        volumeSignature,
        movingAverageSlope,
        relativeStrengthSlope: slope,
        confidence,
    };
}
