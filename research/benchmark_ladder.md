# Benchmark Ladder for AnalogDesk

AnalogDesk is positioned in a narrow slice of the trading‑research landscape: it is not a generic backtester or reinforcement‑learning system but a **historical analogue and failure‑forensics engine**.  To evaluate where it sits and to set performance and feature targets, we compiled a benchmark ladder.  Each rung compares AnalogDesk to tools operating at the same niche, the broader subfield, the overarching category and finally cross‑domain gold standards for similarity search and narrative‑driven analytics.

## 1. Same‑niche tools (historical analogue and pattern similarity)

| Tool | Notable capabilities | Evidence | Lessons / gaps |
| --- | --- | --- | --- |
| **Chart Library** | Returns the top ten most similar historical patterns for a given ticker/date and reports forward returns at multiple horizons【533480994607151†L219-L274】; provides pre‑computed embeddings across ~24 M patterns and includes endpoints for anomaly detection and sector rotation【533480994607151†L219-L274】. | GitHub issue on OpenBB describing the API【533480994607151†L219-L274】. | High‑performance service but offers little interpretability or failure analysis.  Does not explain *why* matches occur nor how to distinguish winners from losers.  Uses fixed embedding approach; not open source. |
| **Historical Pattern Matching** | Uses Dynamic Time Warping and Pearson correlation to rank similar patterns【361904909863444†L3-L32】; adjustable thresholds; interactive charts; statistical metrics such as win rates and excursions【361904909863444†L20-L27】. | Streamlit README【361904909863444†L3-L32】. | Good baseline for shape‑based similarity but ignores volume, volatility contraction, moving averages and failure taxonomy.  No automated clustering or narrative. |
| **Finnhub Pattern Recognition** (API) | Recognises candlestick patterns such as double top/bottom and other technical formations (requires premium access). | API documentation (partially accessible) and marketing; limited accessible lines. | Provides pattern classification but not analogue retrieval; pattern list is fixed and cannot be extended. |

**Gap to fill:** None of the same‑niche tools combine high‑dimensional embeddings (price geometry + volume + volatility + relative strength), optional vision input, *cluster‑level reasoning* and a counterfactual failure panel.

## 2. Same‑subfield tools (technical analysis and backtesting)

These tools support strategy research and chart analysis but do not perform analogue search.  They serve as performance and interface benchmarks for AnalogDesk’s computation and reporting layers.

| Tool | Strengths | Evidence | Lessons for AnalogDesk |
| --- | --- | --- | --- |
| **Backtesting.py** | Lightweight, vectorized and event‑driven backtesting with interactive charts and indicator library【662605082696173†L24-L32】【662605082696173†L41-L64】. | Project documentation. | Demonstrates how a clear API and interactive plots can aid research.  AnalogDesk can adopt similar ergonomics for its report viewer and CLI. |
| **Backtrader** | Full‑featured backtesting and live‑trading engine; supports multiple data feeds, resampling, replaying, a large indicator set and realistic broker simulation【703401452082146†L27-L46】. | Backtrader README. | Highlights the need for robust data ingestion and multi‑timeline support.  AnalogDesk should include deterministic ingestion and resampling pipelines. |
| **VectorBT** | Extremely fast portfolio modelling; supports vectorized and event‑driven modes and optional Rust acceleration【460000603713770†L508-L517】. | VectorBT documentation. | Sets performance expectations for similarity search and retrieval.  AnalogDesk can use vectorized computations and avoid loops to remain responsive. |
| **Zipline** | Ease of use, PyData integration and built‑in statistics【308507751576827†L64-L79】. | Zipline docs. | Shows the value of seamless integration with pandas and machine‑learning libraries.  AnalogDesk should output data frames for further analysis and ensure compatibility with common Python/TypeScript analytics ecosystems. |
| **Lean Engine (QuantConnect)** | Professional event‑driven platform with survivorship‑bias handling, universe selection, portfolio management, scheduled events and pluggable components【998425355828585†L23-L56】. | Lean website. | Illustrates how modular, pluggable architecture and clear separation of concerns enable extension.  AnalogDesk will emulate this by isolating providers, agents and workflows. |
| **FinRL** | Modular DRL framework with environment, agent and application layers; models transaction costs, liquidity and risk aversion【378132159380591†L61-L86】. | FinRL docs. | Inspires the need for modular pipeline with separate environment (data), agent (analysis) and application (reporting).  AnalogDesk adopts a similar layered design but uses rule‑based retrieval rather than RL. |

## 3. Category‑defining tools (multi‑agent financial systems)

| Tool | Concept | Evidence | Relevance |
| --- | --- | --- | --- |
| **TradingAgents** | Multi‑agent LLM framework simulating a trading firm; includes fundamental, sentiment and technical analysts, researchers, traders and risk managers【578435601895426†L19-L37】. | TradingAgents paper / website. | Demonstrates the power of role specialisation and agent collaboration.  AnalogDesk will adopt a similar structure (feature engineer, chart‑vision interpreter, analogue retriever, failure taxonomist, sceptic) but with a focus on analogue retrieval. |
| **OpenBB Core** | Financial data platform built on FastAPI/Pydantic routing multiple providers; emphasises validation and standardized data structures【283090462206441†L96-L115】. | OpenBB blog. | Shows that multi‑provider routing and strong input validation are essential.  AnalogDesk will expose a provider interface for data ingestion and remain provider‑agnostic via dependency injection. |

## 4. Cross‑domain gold standards

Cross‑domain tools outside finance highlight best practices for similarity search, embedding management and narrative reporting.

| Tool / paradigm | Domain | Lesson |
| --- | --- | --- |
| **CLIP** (OpenAI) | Computer vision / cross‑modal retrieval | Embeddings computed from different modalities (images and text) can be stored in a unified space and retrieved via nearest‑neighbour search.  AnalogDesk’s screenshot mode should produce visual embeddings compatible with its price/volume embeddings, though it must clearly flag lower confidence. |
| **Haystack** (deepset) | Question answering / document retrieval | End‑to‑end pipelines that combine embedding generation, vector store, retriever and reader show how to build scalable retrieval systems.  AnalogDesk can follow this architecture: ingestion pipeline -> embedding cache -> retriever -> narrative generator. |
| **LLM narrative frameworks** (e.g., ReAct, chain‑of‑thought prompting) | AI reasoning | Multi‑agent LLM frameworks illustrate how structured outputs and debates can produce transparent reasoning and highlight uncertainty.  AnalogDesk’s failure taxonomist and sceptic should clearly separate evidence, confidence and missing data. |

## Key takeaways

- **Performance**: Tools like VectorBT demonstrate that vectorized operations and optional acceleration can enable very fast computations【460000603713770†L508-L517】; AnalogDesk should design its embedding and retrieval pipeline accordingly.
- **Modularity**: Both FinRL and Lean show the value of modular architectures and clear layer boundaries【378132159380591†L61-L86】【998425355828585†L23-L56】.  AnalogDesk will adopt provider–core–agents–workflow–report separation.
- **Interpretability**: Neither Chart Library nor Historical Pattern Matching provide narrative explanations or failure classifications; this is AnalogDesk’s main differentiator【533480994607151†L219-L274】【361904909863444†L3-L32】.
- **Multi‑agent collaboration**: TradingAgents demonstrates that multiple specialist agents can collaborate to improve decisions【578435601895426†L19-L37】.  AnalogDesk uses a similar structure for feature extraction, visual analysis, retrieval and sceptical review.