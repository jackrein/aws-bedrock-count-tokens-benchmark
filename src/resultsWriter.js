import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

export function writeResults(results) {
  mkdirSync('results', { recursive: true });
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `benchmark-results-${timestamp}.json`;
  const filepath = join('results', filename);
  
  writeFileSync(filepath, JSON.stringify(results, null, 2));
  
  console.log(`\nResults written to: ${filepath}`);
  return filepath;
}
