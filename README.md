# AWS Bedrock CountTokens API Benchmark

Benchmark suite for testing the performance of AWS Bedrock's CountTokens API across different models and input sizes.

## Models Tested

- Claude Sonnet 4: `us.anthropic.claude-sonnet-4-20250514-v1:0`
- Claude Sonnet 4.5: `us.anthropic.claude-sonnet-4-5-20250929-v1:0`

## Test Configuration

- Input sizes: Small (5k tokens), Medium (50k tokens), Large (100k tokens), Extra Large (150k tokens), Super Extra Large (200k tokens)
- Requests per test: 10
- Execution: Sequential
- Output: JSON

## Setup

```bash
npm install
AWS_PROFILE=your-profile npm run generate
```

The `npm run generate` command creates all test data files with exact token counts verified using the CountTokens API. This process may take several minutes.

## Usage

```bash
npm run benchmark
```

## Output

Results are saved to `results/benchmark-results-[timestamp].json` with the following structure:

```json
{
  "metadata": {
    "timestamp": "ISO-8601 timestamp",
    "models": ["model-id-1", "model-id-2"],
    "requestsPerTest": 10,
    "totalDuration": 12345
  },
  "results": [
    {
      "model": "model-id",
      "inputSize": "small|medium|large|extraLarge",
      "inputLength": 532,
      "runs": [...],
      "statistics": {
        "totalRuns": 10,
        "avgLatency": 156.2,
        "minLatency": 142,
        "maxLatency": 189,
        "medianLatency": 155,
        "p95Latency": 178,
        "p99Latency": 189,
        "avgTokenCount": 98.5,
        "minTokenCount": 98,
        "maxTokenCount": 99
      }
    }
  ],
  "summary": {
    "totalTests": 8,
    "totalRequests": 80,
    "overallAvgLatency": 165.3,
    "byModel": [...]
  }
}
```

## Requirements

- Node.js 18+
- AWS credentials configured locally
- Access to AWS Bedrock with the specified models
