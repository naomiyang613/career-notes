import fs from 'node:fs';

const report = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
const metrics = {
  FCP: 'first-contentful-paint',
  LCP: 'largest-contentful-paint',
  TBT: 'total-blocking-time',
  CLS: 'cumulative-layout-shift',
  SI: 'speed-index',
};
let failed = false;

for (const key of categories) {
  const score = report.categories?.[key]?.score;
  const valid = typeof score === 'number' && Number.isFinite(score);
  console.log(`${key}: ${valid ? Math.round(score * 100) : 'missing'}`);
  if (!valid || score < 0.9) failed = true;
}

for (const [label, id] of Object.entries(metrics)) {
  const audit = report.audits?.[id];
  console.log(JSON.stringify({
    metric: label,
    id,
    numericValue: audit?.numericValue ?? null,
    numericUnit: audit?.numericUnit ?? null,
    displayValue: audit?.displayValue ?? 'missing',
  }));
}

if (failed) {
  for (const audit of Object.values(report.audits || {})) {
    if (typeof audit.score === 'number' && audit.score < 0.9 && audit.details?.items?.length) {
      console.log(JSON.stringify({ id: audit.id, title: audit.title, score: audit.score, items: audit.details.items }).slice(0, 12000));
    }
  }
  process.exitCode = 1;
}
