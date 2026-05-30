import fs from 'fs';
import path from 'path';
import { FeatureVector, AnalogueRecord, AnalogueMatch } from '../core/types';
import { computeDistance, distanceToSimilarity } from '../core/embedding';

/**
 * AnalogueRetriever queries a precomputed embedding library to find the
 * most similar historical patterns to a query feature vector. The
 * underlying library is stored on disk as a JSON array of AnalogueRecord
 * objects and loaded lazily on first use. Records lacking feature
 * vectors or with missing data are skipped. Retrieval returns the
 * top K analogues sorted by ascending distance.
 */
export class AnalogueRetriever {
  private readonly libraryPath: string;
  private library: AnalogueRecord[] | null = null;

  constructor(options: { libraryPath?: string } = {}) {
    const defaultPath = path.resolve(__dirname, '../../data/embeddings.json');
    this.libraryPath = options.libraryPath
      ? path.resolve(options.libraryPath)
      : defaultPath;
  }

  private async loadLibrary(): Promise<AnalogueRecord[]> {
    if (this.library) return this.library;
    try {
      const content = await fs.promises.readFile(this.libraryPath, 'utf8');
      const parsed: any[] = JSON.parse(content);
      this.library = parsed.filter((rec) => rec && rec.features);
    } catch (err) {
      console.error(`AnalogueRetriever: failed to load embedding library: ${err}`);
      this.library = [];
    }
    return this.library;
  }

  /**
   * Retrieve the K nearest analogues to the provided feature vector.
   * @param query The query feature vector.
   * @param k Maximum number of analogues to return.
   */
  async retrieveAnalogues(query: FeatureVector, k: number = 5): Promise<AnalogueMatch[]> {
    const library = await this.loadLibrary();
    const matches: AnalogueMatch[] = [];
    for (const rec of library) {
      const distance = computeDistance(query, rec.features);
      const similarity = distanceToSimilarity(distance);
      matches.push({ record: rec, distance, similarity });
    }
    // Sort ascending by distance (descending similarity) and take top k
    matches.sort((a, b) => a.distance - b.distance);
    return matches.slice(0, k);
  }
}