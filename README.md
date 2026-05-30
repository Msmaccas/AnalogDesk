# AnalogDesk

AnalogDesk is a proof‑of‑concept application that searches for historical chart patterns similar to a given stock’s recent behaviour, classifies likely failure modes when breakouts go wrong, and surfaces counterfactual examples. Built for discretionary traders, it answers three core questions:

1. **What does this setup most resemble?** – A similarity search across a library of precomputed pattern embeddings returns the most structurally similar historical cases.
2. **How did those analogues usually resolve?** – Forward return statistics for each analogue help users understand typical outcomes and variability.
3. **If it fails, what kind of failure is it?** – A failure taxonomy classifies the current case into archetypes such as late‑stage failure, wedging handle, too wide and loose, gap and fade or false leader.

Unlike pattern classifiers that merely label shapes (e.g. “cup with handle”), AnalogDesk emphasises analogue retrieval and failure forensics. Each analogue includes forward return data and qualitative tags, and the system generates a short narrative explaining why the selected analogues are appropriate and what risks remain.

## Table of Contents

- Features
- Installation
- Usage
- Environment Variables
- Tests and Smoke
- Limitations
- Roadmap

## Features

- **Feature extraction:** Converts raw OHLCV data into a normalised feature vector capturing price geometry, volatility, volume signature, moving average slope and relative strength slope. Missing data reduces confidence rather than causing errors.
- **Chart vision (optional):** A coarse vision module samples chart screenshots to derive brightness and contrast metrics, merging them into the feature vector when available.
- **Embedding library:** A background worker generates a JSON library of historical patterns from fixture CSV files. Each record stores extracted features and forward returns for 1/3/5/10‑day horizons.
- **Similarity search:** The analogue retriever computes a composite distance between the query features and every record in the library, returning the nearest K analogues with similarity scores.
- **Failure taxonomy:** Simple heuristics classify the current setup as a likely failure type based on moving‑average and relative‑strength slopes, volatility and volume signature. Confidence reflects the support among analogues and the query’s data quality.
- **Sceptical commentary:** A Skeptic agent adds caveats when confidence is low or analogues are weak, ensuring the user understands the limitations of the prediction.
- **Evidence ledger:** Each run produces a machine‑readable ledger capturing input features, analogue details, scoring logic and the final decision.
- **CLI, API and web UI:** The app exposes a command‑line interface for ad‑hoc analyses, an Express API for integration, and a simple HTML dashboard for interactive exploration.

## Installation

AnalogDesk is delivered as a Node/TypeScript monorepo. To build and run it from a clean clone:

    # Install dependencies from lockfile
    npm ci
    # Compile TypeScript to JavaScript under dist/
    npm run build
    # Build the embedding library from fixture data
    npm run worker
    # Run the smoke script to verify basic functionality
    npm run smoke
    # Start the web server on port 3000
    npm start

### Project Layout

The repository uses a monorepo structure:

    apps/
      analogdesk/
        cli.ts           – command‑line interface
        smoke.ts         – smoke test script
    packages/
      core/             – domain types and core algorithms
      providers/        – data provider interfaces and fixture provider
      agents/           – feature engineer, vision, retriever, taxonomist, skeptic
      workflows/        – high‑level orchestration of agents
      reports/          – narrative and evidence ledger generation
      server/           – Express API and web UI
      worker/           – embedding library builder
    fixtures/
      data/ohlcv/       – synthetic CSV data for sample tickers
    data/
      embeddings.json   – generated embedding library (built by worker)
      output/           – saved reports (optional)
    tests/              – Jest unit tests
    .github/workflows/  – GitHub Actions CI (configured for Node)

## Usage

### CLI

Run an analysis from the command line using the compiled CLI (after building and generating embeddings):

    node dist/apps/analogdesk/cli.js --symbol AAPL

The CLI prints a JSON report containing the query features, the nearest analogues, the predicted failure mode and any notes.

### Web Server

Start the server with `npm start` (or `node dist/packages/server/index.js`). By default it listens on `http://localhost:3000` and exposes:

- **GET /** – Simple HTML form to enter a ticker and display the JSON result.
- **POST /analyze** – Accepts JSON `{ "symbol": "AAPL" }` and returns a full report.
- **GET /health** – Health check endpoint.

### Background Worker

The worker processes all CSV files in `fixtures/data/ohlcv/` and writes a JSON embedding library to `data/embeddings.json`. This step must be run whenever new historical data is added. Execute with:

    npm run worker

## Environment Variables

| Variable | Purpose | Default |
|---------|---------|---------|
| `FIXTURE_DATA_DIR` | Override path to the directory containing OHLCV CSV files. | `fixtures/data/ohlcv` |
| `FIXTURE_SCREENSHOT_DIR` | Optional directory containing chart screenshots named `<symbol>.png` for the vision module. | unset |
| `PORT` | Port for the Express server. | `3000` |
| `SMOKE_TICKERS` | Comma‑separated list of tickers for the smoke test. | `AAPL,MSFT,TSLA` |

## Tests and Smoke

Unit tests are written with Jest and cover feature extraction, embedding logic, similarity retrieval, failure taxonomy and sceptical annotations. Run them with:

    npm test

The smoke script exercises the entire pipeline on sample fixtures and will fail if no analogues are found or if any step throws an uncaught error:

    npm run smoke

## Limitations

- **Synthetic data**: The fixture CSV files are synthetic and simplistic; real market data will exhibit noise, gaps, split adjustments and extreme moves.
- **Heuristic taxonomy**: Failure classification relies on simple thresholds and does not capture complex market dynamics. The system is a decision support tool, not a predictive oracle.
- **Small library**: Only a handful of analogues are included by default. The quality of results improves as more historical patterns are ingested.
- **No concurrency**: The worker currently builds the entire library in one shot. For large datasets a streaming or incremental approach is recommended.

## Roadmap

Future iterations may include:

- Integration with real data providers and screenshot capture pipelines.
- Advanced vision extraction using convolutional neural networks or pre‑trained models (e.g. CLIP) to infer pattern shape from images.
- Learned embedding models that capture nuanced relationships between price geometry, volume and context.
- User‑defined analogue weighting (e.g. emphasise tight consolidation or low volatility).
- Scheduling and notifications when current setups evolve into specific analogue families or cross failure thresholds.

AnalogDesk is a research prototype. Use it to explore historical precedent, not to guarantee future performance.