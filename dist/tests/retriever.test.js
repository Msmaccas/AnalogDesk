"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const analogueRetriever_1 = require("../packages/agents/analogueRetriever");
test('retrieveAnalogues returns nearest matches', async () => {
    const tmp = path_1.default.join(__dirname, 'tmp_embeddings.json');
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
    await fs_1.default.promises.writeFile(tmp, JSON.stringify(records));
    const retriever = new analogueRetriever_1.AnalogueRetriever({ libraryPath: tmp });
    const query = {
        priceGeometry: [0, 0],
        volatility: 0.1,
        volumeSignature: 0.5,
        movingAverageSlope: 0.1,
        relativeStrengthSlope: 0.1,
        confidence: 1,
    };
    const matches = await retriever.retrieveAnalogues(query, 1);
    expect(matches.length).toBe(1);
    expect(matches[0].record.symbol).toBe('AAA');
    // cleanup
    await fs_1.default.promises.unlink(tmp);
});
