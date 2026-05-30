"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalogueRetriever = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const embedding_1 = require("../core/embedding");
/**
 * AnalogueRetriever queries a precomputed embedding library to find the
 * most similar historical patterns to a query feature vector. The
 * underlying library is stored on disk as a JSON array of AnalogueRecord
 * objects and loaded lazily on first use. Records lacking feature
 * vectors or with missing data are skipped. Retrieval returns the
 * top K analogues sorted by ascending distance.
 */
class AnalogueRetriever {
    constructor(options = {}) {
        this.library = null;
        const defaultPath = path_1.default.resolve(__dirname, '../../data/embeddings.json');
        this.libraryPath = options.libraryPath
            ? path_1.default.resolve(options.libraryPath)
            : defaultPath;
    }
    async loadLibrary() {
        if (this.library)
            return this.library;
        try {
            const content = await fs_1.default.promises.readFile(this.libraryPath, 'utf8');
            const parsed = JSON.parse(content);
            this.library = parsed.filter((rec) => rec && rec.features);
        }
        catch (err) {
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
    async retrieveAnalogues(query, k = 5) {
        const library = await this.loadLibrary();
        const matches = [];
        for (const rec of library) {
            const distance = (0, embedding_1.computeDistance)(query, rec.features);
            const similarity = (0, embedding_1.distanceToSimilarity)(distance);
            matches.push({ record: rec, distance, similarity });
        }
        // Sort ascending by distance (descending similarity) and take top k
        matches.sort((a, b) => a.distance - b.distance);
        return matches.slice(0, k);
    }
}
exports.AnalogueRetriever = AnalogueRetriever;
