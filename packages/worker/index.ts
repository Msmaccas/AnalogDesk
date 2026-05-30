import { buildEmbeddingLibrary } from './buildEmbeddings';

/**
 * Runs the worker in one‑shot mode. This function builds the embedding
 * library once and exits. In future iterations this could be
 * extended to watch for new data and update the library
 * incrementally. Environment variables may be used to configure the
 * fixture directory.
 */
export async function runWorker(): Promise<void> {
  await buildEmbeddingLibrary(process.env.FIXTURE_DATA_DIR);
}

if (require.main === module) {
  runWorker().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}