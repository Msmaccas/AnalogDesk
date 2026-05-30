import { Skeptic } from '../packages/agents/skeptic';
import { FeatureVector, AnalogueMatch, FailurePrediction } from '../packages/core/types';

test('skeptic warns on low confidence and similarity', () => {
  const skeptic = new Skeptic();
  const query: FeatureVector = {
    priceGeometry: [],
    volatility: 0,
    volumeSignature: 0,
    movingAverageSlope: 0,
    relativeStrengthSlope: 0,
    confidence: 0.3,
  };
  const matches: AnalogueMatch[] = [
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
  const pred: FailurePrediction = {
    mode: 'UNKNOWN',
    confidence: 0.2,
    supportCount: 1,
    totalAnalogues: 1,
  };
  const notes = skeptic.evaluate(query, matches, pred);
  expect(notes.length).toBeGreaterThan(0);
});