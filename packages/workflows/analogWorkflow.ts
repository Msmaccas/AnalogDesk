import { DataProvider } from '../providers';
import { FeatureEngineer } from '../agents/featureEngineer';
import { ChartVisionInterpreter } from '../agents/vision';
import { AnalogueRetriever } from '../agents/analogueRetriever';
import { FailureTaxonomist } from '../agents/failureTaxonomist';
import { Skeptic } from '../agents/skeptic';
import { AnalogReport } from '../core/types';

/**
 * Entry point for the analogue analysis workflow. This function orchestrates
 * feature extraction, similarity retrieval, failure classification and
 * sceptical annotation. It returns a structured AnalogReport summarising
 * the findings. Consumers can call this function directly from CLI,
 * server handlers or tests.
 */
export async function runAnalogAnalysis(options: {
  symbol: string;
  provider: DataProvider;
  useVision?: boolean;
  k?: number;
}): Promise<AnalogReport> {
  const vision = options.useVision ? new ChartVisionInterpreter() : undefined;
  const featureEngineer = new FeatureEngineer({ provider: options.provider, vision });
  const { features: queryFeatures, bars, startDate, endDate } = await featureEngineer.process(
    options.symbol
  );
  const retriever = new AnalogueRetriever();
  const matches = await retriever.retrieveAnalogues(queryFeatures, options.k ?? 5);
  const taxonomist = new FailureTaxonomist();
  const prediction = taxonomist.analyse(queryFeatures, matches);
  const skeptic = new Skeptic();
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