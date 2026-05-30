/**
 * Domain types for AnalogDesk
 */

/**
 * Single OHLCV bar.  Dates are ISO strings to avoid timezone ambiguity.
 */
export interface OHLCV {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

/**
 * Domain entity representing extracted features from a sequence of OHLCV bars.
 * All numeric values are normalised to comparable scales (e.g. percentage changes).
 * Unknown or unavailable values should be NaN and accompanied by a confidence score.
 */
export interface FeatureVector {
  /**
   * Normalised closing‑price trajectory over the pattern window, expressed as
   * percentage change from the first close.  Fixed length for embedding.
   */
  priceGeometry: number[];
  /** Standard deviation of returns within the window. */
  volatility: number;
  /** Mean volume relative to max volume within the window. */
  volumeSignature: number;
  /** 50‑day minus 200‑day moving‑average slope (approximation). */
  movingAverageSlope: number;
  /** Trend slope of closing prices (relative strength proxy). */
  relativeStrengthSlope: number;
  /** Confidence score between 0 and 1 indicating how reliable these features are. */
  confidence: number;
}

/**
 * A stored analogue in the library.
 */
export interface AnalogueRecord {
  id: string;
  symbol: string;
  startDate: string;
  endDate: string;
  features: FeatureVector;
  /** Forward returns for outcome analysis (percentage changes at selected horizons). */
  forwardReturns?: {
    '1d'?: number;
    '3d'?: number;
    '5d'?: number;
    '10d'?: number;
  };
}

/** Failure modes observed in historical patterns. */
export type FailureMode =
  | 'LATE_STAGE_FAILURE'
  | 'WEDGING_HANDLE'
  | 'TOO_WIDE_AND_LOOSE'
  | 'GAP_AND_FADE'
  | 'FALSE_LEADER'
  | 'UNKNOWN';

/** Report produced by the workflow for a given query. */
export interface AnalogReport {
  querySymbol: string;
  queryStart: string;
  queryEnd: string;
  queryFeatures: FeatureVector;
  analogues: AnalogueMatch[];
  likelyFailure: FailurePrediction;
  notes: string[];
}

/** A single analogue match with similarity score. */
export interface AnalogueMatch {
  record: AnalogueRecord;
  distance: number;
  similarity: number;
}

/** Failure prediction summarising likely failure mode and supporting statistics. */
export interface FailurePrediction {
  mode: FailureMode;
  confidence: number;
  supportCount: number;
  totalAnalogues: number;
}