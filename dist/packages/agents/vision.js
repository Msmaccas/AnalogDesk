"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChartVisionInterpreter = void 0;
const fs_1 = __importDefault(require("fs"));
const sharp_1 = __importDefault(require("sharp"));
/**
 * ChartVisionInterpreter extracts coarse features from a chart image.
 * It uses the sharp library to sample pixel intensity values and
 * returns a FeatureVector. The mapping of image features to
 * financial semantics is heuristic; brightness is interpreted as
 * price geometry and contrast as volatility proxy. Because
 * information loss is high when translating a picture of a chart to
 * numeric values, the returned confidence is low. Consumers should
 * treat these features as hints rather than definitive signals.
 */
class ChartVisionInterpreter {
    /**
     * Analyse a screenshot image and derive a feature vector. Only
     * brightness and contrast statistics are extracted. If the image
     * cannot be processed, NaN values are returned with zero
     * confidence.
     *
     * @param filePath Absolute path to the image file.
     */
    async extractFromImage(filePath) {
        try {
            const data = await fs_1.default.promises.readFile(filePath);
            const img = (0, sharp_1.default)(data).grayscale();
            const { width, height } = await img.metadata();
            if (!width || !height) {
                return this.blank();
            }
            // Downsample to reduce processing time; sample the central 100x100 region
            const size = 100;
            const resized = await img
                .extract({ left: 0, top: 0, width: Math.min(size, width), height: Math.min(size, height) })
                .raw()
                .toBuffer();
            let sum = 0;
            let sumSq = 0;
            for (const v of resized) {
                sum += v;
                sumSq += v * v;
            }
            const n = resized.length || 1;
            const mean = sum / n;
            const variance = sumSq / n - mean * mean;
            const std = Math.sqrt(Math.max(variance, 0));
            const brightness = mean / 255; // 0..1
            const contrast = std / 128; // scaled
            return {
                priceGeometry: [],
                volatility: contrast,
                volumeSignature: brightness,
                movingAverageSlope: NaN,
                relativeStrengthSlope: NaN,
                confidence: 0.2,
            };
        }
        catch (err) {
            console.error(`ChartVisionInterpreter: failed to process ${filePath}: ${err}`);
            return this.blank();
        }
    }
    blank() {
        return {
            priceGeometry: [],
            volatility: NaN,
            volumeSignature: NaN,
            movingAverageSlope: NaN,
            relativeStrengthSlope: NaN,
            confidence: 0,
        };
    }
}
exports.ChartVisionInterpreter = ChartVisionInterpreter;
