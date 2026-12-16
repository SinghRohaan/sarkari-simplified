// Every deadline in a sample must quote the original word for word.
// Run: node tests/samples.test.mjs
import { samples } from '../js/samples.js';

let failed = 0;
for (const [key, s] of Object.entries(samples)) {
  const text = s.original.join('\n');
  for (const d of s.summary.deadlines) {
    if (!text.includes(d.quote)) {
      failed++;
      console.error(`✗ ${key}: quote not found in original: "${d.quote}"`);
    }
  }
}
if (failed) process.exit(1);
console.log(`✓ all sample quotes appear in their originals (${Object.keys(samples).length} samples)`);
