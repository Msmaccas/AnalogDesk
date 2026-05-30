# Product Overview: AnalogDesk

AnalogDesk is a historical analogue retrieval and failure‑forensics engine for discretionary traders. It fills a gap left by pattern classifiers: rather than labelling a chart shape and moving on, it surfaces instructive precedent and explains what can go wrong. By comparing a current setup with clusters of similar patterns from the past, AnalogDesk helps traders answer:

*Which previous patterns look like this? How did they resolve? What failure archetype does this case resemble most?*

## Core Promise

**Better decisions through context.** AnalogDesk does not predict future prices. Instead, it offers a structured way to learn from history, highlighting both winning and losing examples that resemble the present and identifying early warning signs of failure.

## Target User

Discretionary equity and swing traders who:

- Use technical and relative‑strength analysis to identify breakout candidates.
- Want to learn from precedent rather than rely solely on generic indicators.
- Value transparency and nuance over black‑box predictions.

## Capabilities Matrix

| Capability | Description | Evidence |
|-----------|-------------|---------|
| Analogue search | Returns the K most similar historical patterns to a query symbol based on multi‑dimensional features. | `packages/agents/analogueRetriever.ts` and `data/embeddings.json`. |
| Outcome profiling | Stores forward returns at multiple horizons for every analogue, enabling simple statistics on post‑pattern behaviour. | `packages/worker/buildEmbeddings.ts` computes `forwardReturns`. |
| Failure taxonomy | Classifies likely failure types (e.g. late‑stage failure, false leader) using heuristic rules and analogue voting. | `packages/agents/failureTaxonomist.ts`. |
| Skeptical commentary | Generates notes when data is thin or analogues are weak, steering users away from false confidence. | `packages/agents/skeptic.ts`. |
| Evidence ledger | Produces a per‑run ledger capturing inputs, similarity metrics, scores and decisions for auditability. | `packages/reports/index.ts`. |
| Interfaces | CLI, REST API and web UI for interactive or programmatic use. | `apps/analogdesk/cli.ts`, `packages/server/index.ts`. |

## User Stories

1. **Researcher identifies a potential breakout:** They run `analogdesk --symbol XYZ` and review the top analogues. Seeing several winners and one failure helps them size their position appropriately.
2. **Risk manager reviews portfolio:** They call the API to fetch failure predictions for all holdings. Names flagged as “false leader” with low confidence trigger a manual chart review.
3. **Educator prepares a lesson:** They use the web UI to demonstrate how a strong relative‑strength slope differentiates winner families from weak ones, making learning interactive.

## Limitations & Disclaimers

AnalogDesk is **not** a predictive engine. It does not incorporate fundamentals, macro factors or real‑time news. Failure classification is heuristic and based on limited synthetic data. All outputs should be considered educational and advisory; traders remain responsible for their decisions.

## Next Steps

Commercialising AnalogDesk would involve:

- Feeding the engine with real, high‑quality historical data and extending the library to thousands of cases.
- Integrating with providers for real‑time OHLCV and chart screenshots.
- Allowing custom pattern windows, weighting schemes and failure rules.
- Building a polished dashboard with charts, interactive filters and exportable reports.
- Offering tiered pricing (see `PRICING.md`) aligned with call volumes, data depth and enterprise features.