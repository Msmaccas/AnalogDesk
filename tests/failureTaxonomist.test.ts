import { FailureTaxonomist } from '../packages/agents/failureTaxonomist';
import { AnalogueMatch, FeatureVector, FailurePrediction } from '../packages/core/types';

test('taxonomist classifies failure based on negative slopes', () => {
  const taxonomist = new FailureTaxonomist();
  const query: FeatureVector = {
    priceGeometry: [],
    volatility: 0.05,
    volumeSignature: 0.6,
    movingAverageSlope: -0.2,
    relativeStrengthSlope: -0.1,
    confidence: 1,
  };
  const analogues: AnalogueMatch[] = [];
  const pred = taxonomist.analyse(query, analogues);
  expect(pred.mode).toBe('FALSE_LEADER');
  expect(pred.confidence).toBeGreaterThan(0);
});