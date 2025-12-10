# Ericsson RAN AI Optimization Platform

[![RuVector](https://img.shields.io/badge/Built%20with-RuVector-blue.svg)](https://github.com/ruvnet/ruvector)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Autonomous Agentic AI platform for Radio Access Network (RAN) optimization** using RAG on ELEX documentation, cognitive council decision-making, and intelligent local vs network-wide parameter generalization.

## Features

### RAG-Enhanced Knowledge Retrieval
- **ELEX Documentation Ingestion**: Vector-based storage and retrieval from Ericsson ELEX documentation
- **GNN-Enhanced Search**: Graph Neural Network layers improve search relevance over time
- **Knowledge Graph**: Concepts and relationships linked for contextual understanding
- **Multiple Collections**: Procedures, parameters, alarms, KPIs, best practices

### Cognitive Council Decision Making
- **Multi-Agent Architecture**: Five specialized council members collaborate on decisions
  - **Analyzer**: Pattern recognition and data analysis
  - **Diagnostician**: Root cause analysis and fault correlation
  - **Optimizer**: Parameter tuning and performance optimization
  - **Predictor**: Trend analysis and forecasting
  - **Coordinator**: Consensus building and decision synthesis
- **Consensus-Based Voting**: Weighted voting with configurable thresholds
- **Continuous Learning**: Outcomes feed back into decision weights

### Intelligent Scope Routing
- **Local vs Network-Wide**: Automatic determination of optimization scope
- **Pattern Detection**: Identifies when local issues suggest network-wide changes
- **Risk Assessment**: Evaluates impact and requires appropriate approvals
- **Scope Hierarchy**:
  - Cell Level (auto-apply)
  - Site Level
  - Cluster Level
  - Region Level
  - Network Level (requires approval)

### Network Parameter Optimization
- **Handover Parameters**: A3 offset, hysteresis, time-to-trigger
- **Power Parameters**: Reference signal power, pMax
- **Load Balancing**: CIO, load balancing offset
- **Antenna Parameters**: Downtilt optimization
- **Strategies**: Conservative, moderate, aggressive, ML-driven

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                 Ericsson RAN AI Platform                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────┐  ┌──────────────────┐  ┌───────────────┐  │
│  │   ELEX RAG      │  │ Cognitive Council│  │ Scope Router  │  │
│  │   Engine        │  │                  │  │               │  │
│  │                 │  │  ┌─────────────┐ │  │ Local ←→      │  │
│  │ • Vector Store  │  │  │  Analyzer   │ │  │ Network-Wide  │  │
│  │ • GNN Layer     │  │  │ Diagnostician│ │  │               │  │
│  │ • Graph DB      │  │  │  Optimizer  │ │  │ • Pattern     │  │
│  │                 │  │  │  Predictor  │ │  │   Detection   │  │
│  │ Collections:    │  │  │ Coordinator │ │  │ • Impact      │  │
│  │ - Procedures    │  │  └─────────────┘ │  │   Analysis    │  │
│  │ - Parameters    │  │                  │  │ • Risk        │  │
│  │ - Alarms        │  │  Consensus       │  │   Assessment  │  │
│  │ - KPIs          │  │  Voting          │  │               │  │
│  │ - Best Practices│  │                  │  │               │  │
│  └────────┬────────┘  └────────┬─────────┘  └───────┬───────┘  │
│           │                    │                    │          │
│           └────────────────────┴────────────────────┘          │
│                                │                               │
│                    ┌───────────┴───────────┐                   │
│                    │  Network Optimizer    │                   │
│                    │                       │                   │
│                    │  • Parameter Tuning   │                   │
│                    │  • Risk Assessment    │                   │
│                    │  • Rollback Planning  │                   │
│                    └───────────────────────┘                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Installation

```bash
# Clone the repository
cd ruvnet/ericsson-ran-ai

# Install dependencies
npm install

# Run the platform
npm start
```

## Quick Start

```javascript
import { EricssonRANPlatform } from './src/index.js';

// Initialize platform
const platform = new EricssonRANPlatform();
await platform.initialize();

// Ingest ELEX documentation
await platform.ingestDocument({
  content: 'Handover optimization procedure for LTE networks...',
  metadata: {
    source: 'ELEX Guide',
    docType: 'procedure',
    ranTechnology: 'LTE'
  }
});

// Query RAG
const context = await platform.queryRAG('How do I optimize handover?');

// Troubleshoot a problem
const result = await platform.troubleshoot({
  id: 'prob_001',
  description: 'High call drop rate in urban cluster',
  kpis: { handover_success_rate: 85, call_drop_rate: 3.5 },
  alarms: [{ type: 'X2_LINK_DOWN' }]
});

// Analyze network and get recommendations
const analysis = await platform.analyzeNetwork(networkState);

// Apply optimization
await platform.applyOptimization(recommendation);
```

## Configuration

Edit `config/ran-config.json`:

```json
{
  "rag": {
    "vectorDimension": 384,
    "indexType": "hnsw",
    "metric": "cosine",
    "chunkSize": 512
  },
  "cognitive": {
    "consensusThreshold": 0.75,
    "maxIterations": 5,
    "learningEnabled": true
  },
  "optimization": {
    "strategy": "moderate",
    "maxChangesPerRound": 5
  },
  "routing": {
    "mode": "automatic"
  }
}
```

## API Reference

### EricssonRANPlatform

| Method | Description |
|--------|-------------|
| `initialize()` | Initialize all platform components |
| `ingestDocument(doc, collection)` | Ingest ELEX documentation |
| `queryRAG(query, options)` | Query RAG system |
| `troubleshoot(problem)` | Troubleshoot using cognitive council |
| `analyzeNetwork(networkState)` | Generate optimization recommendations |
| `applyOptimization(recommendation)` | Apply an optimization |
| `rollbackOptimization(id)` | Rollback an optimization |
| `runOptimizationCycle(state, options)` | Run complete optimization cycle |
| `getStats()` | Get platform statistics |

### Decision Scopes

| Scope | Description | Auto-Apply | Approval |
|-------|-------------|------------|----------|
| CELL | Individual cell | Yes | No |
| SITE | All cells on site | Yes | Recommended |
| CLUSTER | Neighboring sites | No | Yes |
| REGION | Geographic region | No | Yes |
| NETWORK | Entire network | No | Required |

## RAN Parameters

### Handover
- **a3Offset**: -24 to 24 dB (threshold for handover trigger)
- **hysteresis**: 0 to 15 dB (ping-pong prevention)
- **timeToTrigger**: 0 to 5120 ms (handover delay)

### Power
- **referenceSignalPower**: -60 to 50 dBm
- **pMax**: 0 to 33 dBm

### Load Balancing
- **cellIndividualOffset**: -24 to 24 dB
- **loadBalancingOffset**: 0 to 10 dB

## Dependencies

- **RuVector**: Distributed vector database with GNN
- **@ruvector/core**: Core vector operations
- **@ruvector/gnn**: Graph Neural Network layers
- **@ruvector/graph-node**: Cypher queries
- **@ruvector/tiny-dancer**: AI agent routing
- **@ruvector/router**: Semantic routing
- **@ruvector/sona**: Continuous learning

## Project Structure

```
ericsson-ran-ai/
├── src/
│   ├── index.js              # Main entry point
│   ├── rag/
│   │   └── elex-rag-engine.js    # RAG for ELEX docs
│   ├── cognitive/
│   │   └── decision-engine.js    # Cognitive council
│   ├── optimization/
│   │   └── network-optimizer.js  # Parameter optimization
│   ├── routing/
│   │   └── scope-router.js       # Local vs network-wide
│   └── agents/
│       └── ran-optimization-agent.md
├── config/
│   └── ran-config.json       # Configuration
├── data/
│   ├── elex-docs/           # ELEX documentation
│   ├── embeddings/          # Vector embeddings
│   └── knowledge-graph/     # Graph data
├── tests/
└── package.json
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm test`
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

---

**Built with RuVector** - A distributed vector database that learns.
