import { runAllBenchmarks } from './benchmarkRunner.js';
import { writeResults } from './resultsWriter.js';

async function main() {
  console.log('Starting AWS Bedrock CountTokens API Benchmark\n');
  
  const results = await runAllBenchmarks();
  
  console.log('\n--- Summary ---');
  console.log(`Total tests: ${results.summary.totalTests}`);
  console.log(`Total requests: ${results.summary.totalRequests}`);
  console.log(`Overall avg latency: ${results.summary.overallAvgLatency.toFixed(2)}ms`);
  console.log(`Total duration: ${(results.metadata.totalDuration / 1000).toFixed(2)}s`);
  
  console.log('\nBy Model:');
  results.summary.byModel.forEach(m => {
    console.log(`  ${m.model}`);
    console.log(`    Avg latency: ${m.avgLatency.toFixed(2)}ms`);
    console.log(`    Total tokens counted: ${m.totalTokensCounted}`);
  });
  
  writeResults(results);
}

main();
