"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Skeptic = void 0;
/**
 * Skeptic is a post‑processing agent that injects caution into the
 * narrative. It evaluates confidence scores from the feature
 * extraction, analogue retrieval and failure prediction stages,
 * generating notes for the end user. A low confidence in any stage
 * triggers a recommendation for manual review. Skeptic does not
 * modify the prediction, only annotates it.
 */
class Skeptic {
    evaluate(query, matches, prediction) {
        const notes = [];
        if (query.confidence < 0.5) {
            notes.push('Low confidence in extracted features; underlying data may be insufficient.');
        }
        // Evaluate analogue similarity
        const avgSimilarity = matches.length > 0
            ? matches.reduce((sum, m) => sum + m.similarity, 0) / matches.length
            : 0;
        if (avgSimilarity < 0.5) {
            notes.push('Nearest analogues are not very similar; conclusions may be unreliable.');
        }
        if (prediction.confidence < 0.3) {
            notes.push('Failure mode prediction has low support; treat with caution.');
        }
        return notes;
    }
}
exports.Skeptic = Skeptic;
