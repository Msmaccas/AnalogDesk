"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FailureTaxonomist = void 0;
/**
 * FailureTaxonomist analyses the set of retrieved analogues and the query
 * features to infer the most likely failure mode. The implementation
 * uses simple heuristic rules derived from trading folklore: weak
 * relative strength, low volume support or extreme volatility hint at
 * specific failure archetypes. When rules conflict or lack evidence,
 * the UNKNOWN mode is returned with low confidence.
 */
class FailureTaxonomist {
    /** Determine failure mode from a feature vector. */
    classify(feature) {
        // If moving average slope and relative strength slope are negative: false leader
        if (!isNaN(feature.movingAverageSlope) &&
            !isNaN(feature.relativeStrengthSlope) &&
            feature.movingAverageSlope < 0 &&
            feature.relativeStrengthSlope < 0) {
            return 'FALSE_LEADER';
        }
        // If volatility is very high relative to price geometry length: gap and fade
        if (!isNaN(feature.volatility) && feature.volatility > 0.1) {
            return 'GAP_AND_FADE';
        }
        // If volume signature is low: too wide and loose
        if (!isNaN(feature.volumeSignature) && feature.volumeSignature < 0.3) {
            return 'TOO_WIDE_AND_LOOSE';
        }
        return 'UNKNOWN';
    }
    /**
     * Analyse analogues to compute a failure prediction for the query.
     * Confidence is derived from the proportion of analogues agreeing
     * with the mode and the query's own feature confidence.
     */
    analyse(query, analogues) {
        const votes = {
            LATE_STAGE_FAILURE: 0,
            WEDGING_HANDLE: 0,
            TOO_WIDE_AND_LOOSE: 0,
            GAP_AND_FADE: 0,
            FALSE_LEADER: 0,
            UNKNOWN: 0,
        };
        for (const match of analogues) {
            const mode = this.classify(match.record.features);
            votes[mode] = (votes[mode] || 0) + 1;
        }
        // Also classify the query itself to bias toward self characteristics
        const queryMode = this.classify(query);
        votes[queryMode] = (votes[queryMode] || 0) + 1;
        // Choose the highest vote
        let selected = 'UNKNOWN';
        let maxVotes = 0;
        for (const m in votes) {
            const count = votes[m];
            if (count > maxVotes) {
                maxVotes = count;
                selected = m;
            }
        }
        const total = analogues.length + 1; // query vote
        const confidence = total > 0 ? (maxVotes / total) * (query.confidence || 0) : 0;
        return {
            mode: selected,
            confidence,
            supportCount: maxVotes,
            totalAnalogues: total,
        };
    }
}
exports.FailureTaxonomist = FailureTaxonomist;
