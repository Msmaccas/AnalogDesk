const assert = require('assert');

// Load compiled modules from dist. Assumes `npm run build` has been executed.
const featureExtraction = require('../dist/packages/core/featureExtraction');
const embedding = require('../dist/packages/core/embedding');

async function testFeatureExtraction() {
  const bars = [
    { date: '2020-01-01', open: 10, high: 12, low: 9, close: 11, volume: 100 },
    { date: '2020-01-02', open: 11, high: 13, low: 10, close: 12, volume: 120 },
    { date: '2020-01-03', open: 12, high: 14, low: 11, close: 13, volume: 80 },
  ];
  const f = featureExtraction.extractFeatures(bars, 3);
  assert.strictEqual(f.priceGeometry.length, 3);
  assert.ok(Math.abs(f.priceGeometry[1] - ((12 - 11) / 11)) < 1e-6);
  assert.ok(f.volatility > 0);
  assert.ok(f.volumeSignature >= 0 && f.volumeSignature <= 1);
  assert.strictEqual(f.confidence, 1);
}

async function testEmbedding() {
  const dist = embedding.computeDistance(
    {
      priceGeometry: [0, 0],
      volatility: 0.1,
      volumeSignature: 0.5,
      movingAverageSlope: 0,
      relativeStrengthSlope: 0,
      confidence: 1,
    },
    {
      priceGeometry: [1, 1],
      volatility: 0.2,
      volumeSignature: 0.4,
      movingAverageSlope: 0.1,
      relativeStrengthSlope: -0.1,
      confidence: 1,
    }
  );
  assert.ok(dist > 0);
  const sim = embedding.distanceToSimilarity(dist);
  assert.ok(sim > 0);
}

async function testFailureTaxonomist() {
  const { FailureTaxonomist: FT } = require('../dist/packages/agents/failureTaxonomist');
  const taxonomist = new FT();
  const query = {
    priceGeometry: [],
    volatility: 0.05,
    volumeSignature: 0.6,
    movingAverageSlope: -0.2,
    relativeStrengthSlope: -0.1,
    confidence: 1,
  };
  const pred = taxonomist.analyse(query, []);
  assert.strictEqual(pred.mode, 'FALSE_LEADER');
  assert.ok(pred.confidence > 0);
}

async function testSkeptic() {
  const { Skeptic: Sk } = require('../dist/packages/agents/skeptic');
  const skeptic = new Sk();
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
        id: 'x',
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
  assert.ok(notes.length > 0);
}

async function testAnalogueRetriever() {
  // Write temporary embedding file
  const fs = require('fs');
  const path = require('path');
  const tmp = path.join(__dirname, 'tmp_embeddings.json');
  const records = [
    {
      id: 'rec1',
      symbol: 'AAA',
      startDate: '2020-01-01',
      endDate: '2020-01-30',
      features: {
        priceGeometry: [0, 0],
        volatility: 0.1,
        volumeSignature: 0.5,
        movingAverageSlope: 0.1,
        relativeStrengthSlope: 0.1,
        confidence: 1,
      },
    },
    {
      id: 'rec2',
      symbol: 'BBB',
      startDate: '2020-02-01',
      endDate: '2020-02-30',
      features: {
        priceGeometry: [1, 1],
        volatility: 0.5,
        volumeSignature: 0.2,
        movingAverageSlope: -0.1,
        relativeStrengthSlope: -0.2,
        confidence: 1,
      },
    },
  ];
  fs.writeFileSync(tmp, JSON.stringify(records));
  const { AnalogueRetriever: AR } = require('../dist/packages/agents/analogueRetriever');
  const retriever = new AR({ libraryPath: tmp });
  const query = {
    priceGeometry: [0, 0],
    volatility: 0.1,
    volumeSignature: 0.5,
    movingAverageSlope: 0.1,
    relativeStrengthSlope: 0.1,
    confidence: 1,
  };
  const matches = await retriever.retrieveAnalogues(query, 1);
  assert.strictEqual(matches.length, 1);
  assert.strictEqual(matches[0].record.symbol, 'AAA');
  fs.unlinkSync(tmp);
}

async function run() {
  await testFeatureExtraction();
  await testEmbedding();
  await testFailureTaxonomist();
  await testSkeptic();
  await testAnalogueRetriever();
  console.log('All tests passed');
}
run().catch((err) => {
  console.error(err);
  process.exit(1);
});