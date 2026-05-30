import { euclideanDistance, cosineSimilarity, computeDistance, distanceToSimilarity } from '../packages/core/embedding';
import { FeatureVector } from '../packages/core/types';

test('euclideanDistance handles variable lengths', () => {
  expect(euclideanDistance([1, 2], [1, 2, 3])).toBeCloseTo(Math.sqrt(3 * 3));
});

test('cosineSimilarity handles zero vectors', () => {
  expect(cosineSimilarity([0, 0], [0, 0])).toBe(0);
});

test('computeDistance sums component differences', () => {
  const a: FeatureVector = {
    priceGeometry: [0, 0],
    volatility: 0.1,
    volumeSignature: 0.5,
    movingAverageSlope: 0.0,
    relativeStrengthSlope: 0.0,
    confidence: 1,
  };
  const b: FeatureVector = {
    priceGeometry: [1, 1],
    volatility: 0.2,
    volumeSignature: 0.4,
    movingAverageSlope: 0.1,
    relativeStrengthSlope: -0.1,
    confidence: 1,
  };
  const dist = computeDistance(a, b);
  // expected > 0
  expect(dist).toBeGreaterThan(0);
  const similarity = distanceToSimilarity(dist);
  expect(similarity).toBeGreaterThan(0);
});