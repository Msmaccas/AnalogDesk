"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.euclideanDistance = euclideanDistance;
exports.cosineSimilarity = cosineSimilarity;
exports.computeDistance = computeDistance;
exports.distanceToSimilarity = distanceToSimilarity;
/**
 * Compute Euclidean distance between two numeric arrays.  Arrays may differ in length;
 * the shorter one is padded with zeros.
 */
function euclideanDistance(a, b) {
    const maxLen = Math.max(a.length, b.length);
    let sum = 0;
    for (let i = 0; i < maxLen; i++) {
        const ai = i < a.length ? a[i] : 0;
        const bi = i < b.length ? b[i] : 0;
        const diff = ai - bi;
        sum += diff * diff;
    }
    return Math.sqrt(sum);
}
/**
 * Compute cosine similarity between two numeric arrays.  Arrays may differ in length;
 * the shorter one is padded with zeros.
 */
function cosineSimilarity(a, b) {
    const maxLen = Math.max(a.length, b.length);
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < maxLen; i++) {
        const ai = i < a.length ? a[i] : 0;
        const bi = i < b.length ? b[i] : 0;
        dot += ai * bi;
        normA += ai * ai;
        normB += bi * bi;
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    return denom === 0 ? 0 : dot / denom;
}
/**
 * Compute a composite distance between two feature vectors.  The distance is
 * calculated as a weighted sum of component distances.  Price geometry uses
 * Euclidean distance; scalar properties use absolute difference.  Missing
 * values (NaN) contribute zero to the distance but reduce overall confidence.
 */
function computeDistance(a, b) {
    let distance = 0;
    // Price geometry weight high because shape is important
    distance += euclideanDistance(a.priceGeometry, b.priceGeometry);
    // Scalar features; if NaN treat as 0 difference but reduce weight
    const scalars = [
        'volatility',
        'volumeSignature',
        'movingAverageSlope',
        'relativeStrengthSlope',
    ];
    for (const key of scalars) {
        const av = a[key];
        const bv = b[key];
        if (isNaN(av) || isNaN(bv)) {
            continue;
        }
        distance += Math.abs(av - bv);
    }
    return distance;
}
/**
 * Convert distance to similarity score in [0,1].  Smaller distance yields higher similarity.
 */
function distanceToSimilarity(distance) {
    return 1 / (1 + distance);
}
