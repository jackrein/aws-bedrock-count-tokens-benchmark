import { countTokens } from './tokenCounter.js';
import { MODELS, TEST_SIZES, REQUESTS_PER_TEST } from './config.js';
import { testInputs } from './testData.js';

async function runSingleBenchmark(modelId, testSize, text) {
  const runs = [];
  
  for (let i = 0; i < REQUESTS_PER_TEST; i++) {
    const result = await countTokens(modelId, text);
    runs.push(result);
  }

  return {
    model: modelId,
    inputSize: testSize,
    inputLength: text.length,
    runs,
    statistics: calculateStatistics(runs)
  };
}

function calculateStatistics(runs) {
  const latencies = runs.map(r => r.latency).sort((a, b) => a - b);
  const tokenCounts = runs.map(r => r.tokenCount);
  
  return {
    totalRuns: runs.length,
    avgLatency: average(latencies),
    minLatency: Math.min(...latencies),
    maxLatency: Math.max(...latencies),
    medianLatency: median(latencies),
    p95Latency: percentile(latencies, 95),
    p99Latency: percentile(latencies, 99),
    avgTokenCount: average(tokenCounts),
    minTokenCount: Math.min(...tokenCounts),
    maxTokenCount: Math.max(...tokenCounts)
  };
}

function average(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function median(arr) {
  const mid = Math.floor(arr.length / 2);
  return arr.length % 2 === 0 ? (arr[mid - 1] + arr[mid]) / 2 : arr[mid];
}

function percentile(arr, p) {
  const index = Math.ceil((p / 100) * arr.length) - 1;
  return arr[index];
}

export async function runAllBenchmarks() {
  const results = [];
  const startTime = Date.now();

  for (const model of MODELS) {
    for (const [key, size] of Object.entries(TEST_SIZES)) {
      console.log(`Running benchmark: ${model} - ${size.name}`);
      const result = await runSingleBenchmark(model, size.name, testInputs[key]);
      results.push(result);
    }
  }

  const endTime = Date.now();

  return {
    metadata: {
      timestamp: new Date().toISOString(),
      models: MODELS,
      requestsPerTest: REQUESTS_PER_TEST,
      totalDuration: endTime - startTime
    },
    results,
    summary: generateSummary(results)
  };
}

function generateSummary(results) {
  return {
    totalTests: results.length,
    totalRequests: results.reduce((sum, r) => sum + r.statistics.totalRuns, 0),
    overallAvgLatency: average(results.map(r => r.statistics.avgLatency)),
    byModel: MODELS.map(model => ({
      model,
      avgLatency: average(
        results.filter(r => r.model === model).map(r => r.statistics.avgLatency)
      ),
      totalTokensCounted: results
        .filter(r => r.model === model)
        .reduce((sum, r) => sum + r.statistics.avgTokenCount * r.statistics.totalRuns, 0)
    }))
  };
}
