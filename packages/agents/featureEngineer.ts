import { DataProvider } from '../providers';
import { extractFeatures } from '../core/featureExtraction';
import { FeatureVector, OHLCV } from '../core/types';
import { ChartVisionInterpreter } from './vision';

/**
 * FeatureEngineer orchestrates the extraction of numeric features from
 * time‑series OHLCV data and optional screenshots. It delegates the
 * heavy lifting to core utilities but retains responsibility for
 * merging information, handling missing data and propagating
 * confidence scores.
 */
export class FeatureEngineer {
  private readonly provider: DataProvider;
  private readonly vision?: ChartVisionInterpreter;

  constructor(options: { provider: DataProvider; vision?: ChartVisionInterpreter }) {
    this.provider = options.provider;
    this.vision = options.vision;
  }

  /**
   * Processes the specified ticker. Returns a tuple containing the
   * extracted feature vector, the underlying OHLCV bars and the
   * observation window. The date range is derived from the OHLCV
   * series if available; otherwise unknown values are used.
   */
  async process(symbol: string): Promise<{
    features: FeatureVector;
    bars: OHLCV[];
    startDate: string;
    endDate: string;
  }> {
    const bars = await this.provider.getOHLCV(symbol);
    const features = extractFeatures(bars);
    let visionFeatures: FeatureVector | null = null;
    if (this.vision) {
      // attempt to extract additional features from screenshot
      try {
        const path = (await (this.provider as any).getScreenshotPath?.(symbol)) as
          | string
          | undefined;
        if (path) {
          visionFeatures = await this.vision.extractFromImage(path);
        }
      } catch (err) {
        console.error(`FeatureEngineer: vision extraction failed for ${symbol}: ${err}`);
      }
    }
    // Merge features: when numeric values from vision exist and OHLCV value is NaN,
    // use vision value. Confidence is combined multiplicatively for independence.
    if (visionFeatures) {
      const merged: FeatureVector = { ...features };
      const mergeField = <K extends keyof FeatureVector>(field: K) => {
        const baseVal = features[field];
        const visionVal = visionFeatures![field];
        if ((typeof baseVal === 'number' && isNaN(baseVal as any)) && typeof visionVal === 'number' && !isNaN(visionVal as any)) {
          (merged as any)[field] = visionVal;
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
        startDate: bars[0]?.date ?? 'UNKNOWN',
        endDate: bars[bars.length - 1]?.date ?? 'UNKNOWN',
      };
    }
    return {
      features,
      bars,
      startDate: bars[0]?.date ?? 'UNKNOWN',
      endDate: bars[bars.length - 1]?.date ?? 'UNKNOWN',
    };
  }
}