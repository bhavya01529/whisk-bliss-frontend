import fs from 'node:fs/promises';
import path from 'node:path';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function annotation(test, type) {
  return test.annotations
    .filter((entry) => entry.type === type)
    .map((entry) => entry.description)
    .filter(Boolean)
    .join('\n');
}

function categoryFrom(test) {
  const firstTitle = test.titlePath()[1] ?? '';
  if (firstTitle.includes('[BACKEND]')) return 'Backend';
  if (firstTitle.includes('[INTEGRATION]')) return 'Integration';
  return 'Frontend';
}

function causeFor(record) {
  const explicit = annotation(record.test, 'suspected-cause');
  if (explicit) return explicit;
  if (record.status === 'passed' || record.status === 'skipped') return 'Not applicable';

  const category = categoryFrom(record.test);
  if (category === 'Backend') return 'Suspected backend/API or local API configuration; unconfirmed.';
  if (category === 'Integration') return 'Suspected authentication or frontend-backend integration; unconfirmed.';
  return 'Suspected frontend behavior or local frontend configuration; unconfirmed.';
}

function resultLabel(record) {
  if (record.status === 'skipped') return 'BLOCKED';
  if (record.status === 'passed') return 'PASS';
  return 'FAIL';
}

function errorText(record) {
  if (record.status === 'skipped') {
    return (
      annotation(record.test, 'skip') ||
      record.result.error?.message ||
      'Prerequisite unavailable.'
    );
  }
  return record.result.error?.message ?? '';
}

export default class QaHtmlReporter {
  constructor(options = {}) {
    this.outputFile = options.outputFile ?? 'qa-playwright-report/qa-report.html';
    this.records = new Map();
  }

  onTestEnd(test, result) {
    const previous = this.records.get(test.id);
    if (!previous || result.retry >= previous.result.retry) {
      this.records.set(test.id, { test, result, status: result.status });
    }
  }

  async onEnd() {
    const records = [...this.records.values()];
    const counts = {
      total: records.length,
      passed: records.filter((record) => record.status === 'passed').length,
      failed: records.filter(
        (record) => record.status !== 'passed' && record.status !== 'skipped',
      ).length,
      blocked: records.filter((record) => record.status === 'skipped').length,
    };

    const rows = records
      .map((record) => {
        const attachments = record.result.attachments
          .map((attachment) => {
            const label = escapeHtml(attachment.name);
            if (!attachment.path) return `<span>${label}</span>`;
            const relativePath = path
              .relative(path.dirname(this.outputFile), attachment.path)
              .replaceAll(path.sep, '/');
            return `<a href="${escapeHtml(relativePath)}">${label}</a>`;
          })
          .join('<br>');
        const status = resultLabel(record);
        const category = categoryFrom(record.test);

        return `<tr>
          <td><span class="badge ${status.toLowerCase()}">${status}</span></td>
          <td>${escapeHtml(category)}</td>
          <td>${escapeHtml(record.test.titlePath().join(' › '))}</td>
          <td>${escapeHtml(annotation(record.test, 'page-url') || annotation(record.test, 'target-url') || '—')}</td>
          <td>${escapeHtml(annotation(record.test, 'expected') || 'See test description.')}</td>
          <td>${escapeHtml(status === 'PASS' ? 'Assertions passed.' : errorText(record))}</td>
          <td>${escapeHtml(causeFor(record))}</td>
          <td>${escapeHtml(annotation(record.test, 'browser-console-errors') || '—')}</td>
          <td>${escapeHtml(annotation(record.test, 'failed-network-requests') || '—')}</td>
          <td>${attachments || '—'}</td>
        </tr>`;
      })
      .join('\n');

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Whisk Bliss QA Report</title>
  <style>
    :root { color-scheme: light; font-family: Arial, sans-serif; color: #30231d; background: #f7f2e9; }
    body { margin: 0; padding: 28px; }
    main { max-width: 1500px; margin: auto; }
    h1 { font-family: Georgia, serif; font-weight: 500; }
    .summary { display: flex; flex-wrap: wrap; gap: 12px; margin: 20px 0; }
    .metric { padding: 14px 18px; border: 1px solid #e5d8c9; border-radius: 12px; background: #fffdf9; }
    .metric strong { display: block; font-size: 22px; }
    .notice { padding: 14px; border-left: 4px solid #8b5e3c; background: #fffdf9; line-height: 1.5; }
    .table-wrap { overflow: auto; border: 1px solid #e5d8c9; border-radius: 12px; background: #fffdf9; }
    table { width: 100%; border-collapse: collapse; min-width: 1200px; }
    th, td { padding: 10px 12px; border-bottom: 1px solid #eee5db; text-align: left; vertical-align: top; white-space: pre-wrap; }
    th { position: sticky; top: 0; background: #f4ede3; }
    .badge { display: inline-block; padding: 5px 8px; border-radius: 99px; font-size: 12px; font-weight: bold; }
    .pass { color: #1e5c2c; background: #e7f2e8; }
    .fail { color: #8c2b24; background: #fbe9e6; }
    .blocked { color: #6c4a00; background: #fff1d2; }
    a { color: #563b2e; }
    footer { margin-top: 20px; color: #74675f; font-size: 13px; }
  </style>
</head>
<body>
  <main>
    <h1>Whisk Bliss QA Report</h1>
    <p>Generated ${escapeHtml(new Date().toISOString())}. Test target is local development only.</p>
    <div class="summary">
      <div class="metric"><strong>${counts.total}</strong>Total tests</div>
      <div class="metric"><strong>${counts.passed}</strong>Passed</div>
      <div class="metric"><strong>${counts.failed}</strong>Failed</div>
      <div class="metric"><strong>${counts.blocked}</strong>Blocked</div>
    </div>
    <p class="notice">
      BLOCKED means a test was intentionally not executed because credentials, OTP, an isolated database,
      or permission for a state-changing operation was unavailable. Suspected failure causes are hypotheses,
      not confirmed diagnoses. Exact failures, browser console errors, failed network requests, screenshots,
      and traces are listed per test when available.
    </p>
    <div class="table-wrap">
      <table>
        <thead><tr>
          <th>Result</th><th>Area</th><th>Test</th><th>Page/API URL</th>
          <th>Expected</th><th>Actual / error</th><th>Cause</th>
          <th>Console errors</th><th>Failed requests</th><th>Failure artifacts</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <footer>For trace playback and the full Playwright UI report, open the sibling playwright-html directory.</footer>
  </main>
</body>
</html>`;

    await fs.mkdir(path.dirname(this.outputFile), { recursive: true });
    await fs.writeFile(this.outputFile, html, 'utf8');
  }
}
