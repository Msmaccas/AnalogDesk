"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateNarrative = generateNarrative;
exports.generateEvidenceLedger = generateEvidenceLedger;
exports.persistReport = persistReport;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
/**
 * Generate a human‑readable narrative summarising the analogue analysis.
 * The narrative explains why certain analogues were selected and the
 * rationale behind the failure prediction. It is deliberately
 * conservative: when evidence is thin it explicitly calls this out.
 */
function generateNarrative(report) {
    const lines = [];
    lines.push(`Analogue analysis for ${report.querySymbol} (${report.queryStart}–${report.queryEnd})`);
    lines.push('');
    if (report.analogues.length === 0) {
        lines.push('No analogues were found in the library. Unable to provide comparison.');
    }
    else {
        lines.push(`Top ${report.analogues.length} analogues (closest first):`);
        report.analogues.forEach((match, idx) => {
            lines.push(`${idx + 1}. ${match.record.symbol} (${match.record.startDate}–${match.record.endDate}), similarity=${match.similarity.toFixed(3)}`);
        });
        lines.push('');
        lines.push(`Most likely failure mode: ${report.likelyFailure.mode} (confidence ${report.likelyFailure.confidence.toFixed(2)}, support ${report.likelyFailure.supportCount}/${report.likelyFailure.totalAnalogues})`);
    }
    if (report.notes && report.notes.length > 0) {
        lines.push('');
        lines.push('Caveats:');
        report.notes.forEach((note) => lines.push(`- ${note}`));
    }
    return lines.join('\n');
}
/**
 * Build a JSON evidence ledger summarising inputs, scores and decisions.
 * Each ledger entry captures the source (query or analogue), the
 * timestamp of evaluation, the values used and the resulting scores.
 */
function generateEvidenceLedger(report) {
    const now = new Date().toISOString();
    const ledger = [];
    ledger.push({
        type: 'QUERY',
        symbol: report.querySymbol,
        startDate: report.queryStart,
        endDate: report.queryEnd,
        features: report.queryFeatures,
        timestamp: now,
        reason: 'Input features used for analogue search',
    });
    report.analogues.forEach((match) => {
        ledger.push({
            type: 'ANALOGUE',
            symbol: match.record.symbol,
            startDate: match.record.startDate,
            endDate: match.record.endDate,
            features: match.record.features,
            similarity: match.similarity,
            distance: match.distance,
            timestamp: now,
            reason: 'Analogue retrieved by similarity search',
        });
    });
    ledger.push({
        type: 'PREDICTION',
        mode: report.likelyFailure.mode,
        confidence: report.likelyFailure.confidence,
        supportCount: report.likelyFailure.supportCount,
        totalAnalogues: report.likelyFailure.totalAnalogues,
        timestamp: now,
        reason: 'Failure mode derived from heuristics and analogue votes',
    });
    return ledger;
}
/**
 * Persist the narrative and ledger to disk under `data/output`. Existing
 * files with the same symbol will be overwritten. This side effect is
 * optional and should not throw on failure.
 */
async function persistReport(report) {
    try {
        const outDir = path_1.default.resolve(__dirname, '../../data/output');
        await fs_1.default.promises.mkdir(outDir, { recursive: true });
        const base = path_1.default.join(outDir, report.querySymbol);
        const narrative = generateNarrative(report);
        const ledger = generateEvidenceLedger(report);
        await fs_1.default.promises.writeFile(`${base}.md`, narrative, 'utf8');
        await fs_1.default.promises.writeFile(`${base}.ledger.json`, JSON.stringify(ledger, null, 2), 'utf8');
    }
    catch (err) {
        console.error(`persistReport: failed to write report: ${err}`);
    }
}
