"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runAnalogAnalysis = runAnalogAnalysis;
const featureEngineer_1 = require("../agents/featureEngineer");
const vision_1 = require("../agents/vision");
const analogueRetriever_1 = require("../agents/analogueRetriever");
const failureTaxonomist_1 = require("../agents/failureTaxonomist");
const skeptic_1 = require("../agents/skeptic");
/**
 * Entry point for the analogue analysis workflow. This function orchestrates
 * feature extraction, similarity retrieval, failure classification and
 * sceptical annotation. It returns a structured AnalogReport summarising
 * the findings. Consumers can call this function directly from CLI,
 * server handlers or tests.
 */
async function runAnalogAnalysis(options) {
    var _a;
    const vision = options.useVision ? new vision_1.ChartVisionInterpreter() : undefined;
    const featureEngineer = new featureEngineer_1.FeatureEngineer({ provider: options.provider, vision });
    const { features: queryFeatures, bars, startDate, endDate } = await featureEngineer.process(options.symbol);
    const retriever = new analogueRetriever_1.AnalogueRetriever();
    const matches = await retriever.retrieveAnalogues(queryFeatures, (_a = options.k) !== null && _a !== void 0 ? _a : 5);
    const taxonomist = new failureTaxonomist_1.FailureTaxonomist();
    const prediction = taxonomist.analyse(queryFeatures, matches);
    const skeptic = new skeptic_1.Skeptic();
    const notes = skeptic.evaluate(queryFeatures, matches, prediction);
    return {
        querySymbol: options.symbol,
        queryStart: startDate,
        queryEnd: endDate,
        queryFeatures,
        analogues: matches,
        likelyFailure: prediction,
        notes,
    };
}
