# Agents for AnalogDesk

AnalogDesk uses a small team of cooperating agents to transform raw market data into actionable analogue analyses. Each agent encapsulates a single responsibility and operates on explicit inputs and outputs. Agents never perform actions outside their remit and cannot read or write global state except through their defined interfaces.

## Agent Roles

| Agent | Responsibility | Inputs | Outputs | Done Criteria |
|------|---------------|--------|---------|---------------|
| **FeatureEngineer** | Convert raw OHLCV bars (and optional chart screenshots) into a normalised `FeatureVector`. It merges numeric features from time‑series with coarse vision hints when available. | `symbol`, `provider` | `{ features: FeatureVector, bars, startDate, endDate }` | Extracts all numeric fields even when some values are missing. Confidences reflect data sufficiency. |
| **ChartVisionInterpreter** | Interpret chart screenshots to derive brightness and contrast metrics as weak proxies for price geometry and volatility. | `imagePath` | `FeatureVector` with only volatility and volumeSignature filled; other fields unknown; low confidence. | Returns within 1 second and never throws. |
| **AnalogueRetriever** | Search a precomputed embedding library of historical patterns and return the K most similar analogues. | `FeatureVector`, `k` | Array of `AnalogueMatch` sorted by distance. | Library loaded and matches returned even if empty. |
| **FailureTaxonomist** | Infer the most likely failure mode based on query features and analogue features using heuristic voting. | `queryFeatures`, `analogueMatches` | `FailurePrediction` | Provides a mode in the defined enum and confidence derived from votes. |
| **Skeptic** | Generate cautionary notes when data or models are uncertain. | `queryFeatures`, `analogueMatches`, `FailurePrediction` | Array of strings | Adds a note whenever confidence is below thresholds. |

## Operational Rules

1. **Deterministic outputs**: Given the same inputs, agents must produce identical outputs across runs. Randomness is not permitted.
2. **Error handling**: Agents swallow exceptions and return default or empty values; they never throw to callers.
3. **Confidence propagation**: Agents combine confidences multiplicatively when merging information sources. Low confidence in any stage reduces overall trust.
4. **Least privilege**: Agents only read files or environment variables that are explicitly passed to them (e.g. `FixtureDataProvider` obtains paths from its constructor).
5. **No side effects**: Agents do not persist data or mutate global state. Persistence is delegated to the reports layer.

## Build/Run/Verify Criteria

- **Build**: `npm ci` followed by `npm run build` compiles all agent modules under `dist/` with no TypeScript errors.
- **Run**: `npm run smoke` executes the `FeatureEngineer`, `AnalogueRetriever`, `FailureTaxonomist` and `Skeptic` in sequence for a set of fixture tickers and prints a narrative. All analyses must complete without uncaught errors.
- **Verify**: Unit tests under `tests/` validate each agent’s expected behaviour, including edge cases (e.g. missing data, negative slopes). `npm test` must pass with 100 % success.
- **Done**: Once agents meet the above criteria and produce stable outputs on fixture data, they are considered production‑ready for this iteration. Future enhancements (e.g. deep vision extraction, reinforcement learning) can introduce new agent roles while preserving existing contracts.