"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeatureEngineer = void 0;
const featureExtraction_1 = require("../core/featureExtraction");
/**
 * FeatureEngineer orchestrates the extraction of numeric features from
 * time‑series OHLCV data and optional screenshots. It delegates the
 * heavy lifting to core utilities but retains responsibility for
 * merging information, handling missing data and propagating
 * confidence scores.
 */
class FeatureEngineer {
    constructor(options) {
        this.provider = options.provider;
        this.vision = options.vision;
    }
    /**
     * Processes the specified ticker. Returns a tuple containing the
     * extracted feature vector, the underlying OHLCV bars and the
     * observation window. The date range is derived from the OHLCV
     * series if available; otherwise unknown values are used.
     */
    async process(symbol) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
        const bars = await this.provider.getOHLCV(symbol);
        const features = (0, featureExtraction_1.extractFeatures)(bars);
        let visionFeatures = null;
        if (this.vision) {
            // attempt to extract additional features from screenshot
            try {
                const path = (await ((_b = (_a = this.provider).getScreenshotPath) === null || _b === void 0 ? void 0 : _b.call(_a, symbol)));
                if (path) {
                    visionFeatures = await this.vision.extractFromImage(path);
                }
            }
            catch (err) {
                console.error(`FeatureEngineer: vision extraction failed for ${symbol}: ${err}`);
            }
        }
        // Merge features: when numeric values from vision exist and OHLCV value is NaN,
        // use vision value. Confidence is combined multiplicatively for independence.
        if (visionFeatures) {
            const merged = { ...features };
            const mergeField = (field) => {
                const baseVal = features[field];
                const visionVal = visionFeatures[field];
                if ((typeof baseVal === 'number' && isNaN(baseVal)) && typeof visionVal === 'number' && !isNaN(visionVal)) {
                    merged[field] = visionVal;
                }
            };
            mergeField('volatility');
            mergeField('volumeSignature');
            mergeField('movingAverageSlope');
            mergeField('relativeStrengthSlope');
            // For price geometry we cannot merge; we keep OHLCV series
            merged.confidence = Math.max(features.confidence * (visionFeatures.confidence || 1), 0);
            return {
                features: merged,
                bars,
                startDate: (_d = (_c = bars[0]) === null || _c === void 0 ? void 0 : _c.date) !== null && _d !== void 0 ? _d : 'UNKNOWN',
                endDate: (_f = (_e = bars[bars.length - 1]) === null || _e === void 0 ? void 0 : _e.date) !== null && _f !== void 0 ? _f : 'UNKNOWN',
            };
        }
        return {
            features,
            bars,
            startDate: (_h = (_g = bars[0]) === null || _g === void 0 ? void 0 : _g.date) !== null && _h !== void 0 ? _h : 'UNKNOWN',
            endDate: (_k = (_j = bars[bars.length - 1]) === null || _j === void 0 ? void 0 : _j.date) !== null && _k !== void 0 ? _k : 'UNKNOWN',
        };
    }
}
exports.FeatureEngineer = FeatureEngineer;
