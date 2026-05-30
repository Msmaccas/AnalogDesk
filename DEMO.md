# AnalogDesk Demo

This demo showcases how AnalogDesk retrieves analogues for a given stock, identifies potential failure modes, and annotates the results with sceptical notes.

## Prerequisites

1. Install dependencies and compile the project:

    npm ci
    npm run build

2. Build the embedding library from fixture data:

    npm run worker

3. Run the smoke script to ensure the pipeline functions end‑to‑end:

    npm run smoke

## Running the Demo

### Command Line

Analyse a ticker by running the CLI. For example, to analyse Apple:

    node dist/apps/analogdesk/cli.js --symbol AAPL

This prints a JSON report similar to:

```
{
  "querySymbol": "AAPL",
  "queryStart": "2020-01-10",
  "queryEnd": "2020-02-09",
  "queryFeatures": { … },
  "analogues": [
    {
      "record": { "symbol": "MSFT", … },
      "distance": 0.73,
      "similarity": 0.58
    },
    …
  ],
  "likelyFailure": {
    "mode": "UNKNOWN",
    "confidence": 0.25,
    "supportCount": 2,
    "totalAnalogues": 6
  },
  "notes": [
    "Nearest analogues are not very similar; conclusions may be unreliable."
  ]
}
```

Interpretation:

- **queryFeatures** show the extracted numeric representation of AAPL’s recent price and volume history.
- **analogues** list the closest historical patterns (here from MSFT and TSLA) with similarity scores; higher is more similar.
- **likelyFailure** summarises the most plausible failure type. In this synthetic example the confidence is low, indicating little evidence.
- **notes** from the Skeptic agent caution that similarities are weak.

### Web UI

Start the server with:

    npm start

Open `http://localhost:3000` in a browser. Enter a ticker symbol and click **Analyze**. The JSON response is displayed in place. This simple UI demonstrates how the API can be embedded into dashboards or trading notebooks.

### API Integration

Make a POST request to `/analyze` with JSON `{ "symbol": "TSLA" }` to receive a full report. For example, using `curl`:

    curl -X POST -H 'Content-Type: application/json' -d '{"symbol":"TSLA"}' http://localhost:3000/analyze

The response structure matches the CLI output.

## Extending the Demo

To add more fixtures, place additional CSV files into `fixtures/data/ohlcv/` and rerun `npm run worker`. The similarity search will automatically include new patterns.

To test the vision module, supply a directory of chart screenshots via `FIXTURE_SCREENSHOT_DIR` and set `useVision: true` when calling the workflow from code. The CLI and server currently run vision off by default for performance.