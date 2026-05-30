"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runWorker = runWorker;
const buildEmbeddings_1 = require("./buildEmbeddings");
/**
 * Runs the worker in one‑shot mode. This function builds the embedding
 * library once and exits. In future iterations this could be
 * extended to watch for new data and update the library
 * incrementally. Environment variables may be used to configure the
 * fixture directory.
 */
async function runWorker() {
    await (0, buildEmbeddings_1.buildEmbeddingLibrary)(process.env.FIXTURE_DATA_DIR);
}
if (require.main === module) {
    runWorker().catch((err) => {
        console.error(err);
        process.exit(1);
    });
}
