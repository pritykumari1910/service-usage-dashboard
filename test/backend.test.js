const assert = require('node:assert/strict');
const { after, before, describe, test } = require('node:test');

const app = require('../src/app');
const {
  getNormalizedServices,
  getUsageRecords,
  getUsageSummary,
} = require('../src/services/usageService');

let server;
let baseUrl;

before(async () => {
  server = await new Promise((resolve) => {
    const runningServer = app.listen(0, () => resolve(runningServer));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
});

async function request(path) {
  const response = await fetch(`${baseUrl}${path}`);
  return { response, body: await response.json() };
}

function warningOf(warnings, type) {
  return warnings.find((warning) => warning.type === type);
}

describe('usage data processing', () => {
  test('removes exact duplicates from the returned dataset', () => {
    const result = getUsageRecords();

    assert.equal(result.count, 240);
    assert.equal(warningOf(result.warnings, 'exact_duplicates_removed').count, 1);
  });

  test('normalizes service names for the services list', () => {
    const result = getNormalizedServices();

    assert.equal(result.count, 8);
    assert.ok(result.data.includes('payments-api'));
    assert.ok(!result.data.includes('Payments-API'));
  });

  test('handles missing P95 values without breaking the summary', () => {
    const result = getUsageSummary();
    const warning = warningOf(result.warnings, 'missing_p95_ms');

    assert.equal(warning.count, 2);
    assert.equal(typeof result.data.averageP95Ms, 'number');
  });

  test('reports negative cost values as a warning', () => {
    const result = getUsageRecords();
    const warning = warningOf(result.warnings, 'negative_cost');

    assert.equal(warning.count, 1);
    assert.equal(warning.records[0].cost_usd, -130.28);
  });

  test('calculates the overall error rate correctly', () => {
    const result = getUsageSummary();
    const expectedRate = (168255 / 44817354) * 100;

    assert.equal(result.data.totalRequests, 44817354);
    assert.equal(result.data.totalErrors, 168255);
    assert.ok(Math.abs(result.data.errorRatePercent - expectedRate) < Number.EPSILON);
  });
});

describe('usage API', () => {
  test('returns usage records and data quality warnings', async () => {
    const { response, body } = await request('/api/usage');

    assert.equal(response.status, 200);
    assert.equal(body.count, 240);
    assert.ok(Array.isArray(body.data));
    assert.ok(Array.isArray(body.warnings));
  });

  test('filters services case-insensitively', async () => {
    const { response, body } = await request('/api/usage?service=PAYMENTS-API');

    assert.equal(response.status, 200);
    assert.equal(body.count, 31);
    assert.ok(body.data.some((record) => record.service === 'Payments-API'));
    assert.ok(body.data.every((record) => record.service.toLowerCase() === 'payments-api'));
  });

  test('rejects an empty service filter with HTTP 400', async () => {
    const { response, body } = await request('/api/usage?service=%20');

    assert.equal(response.status, 400);
    assert.match(body.error, /non-empty string/i);
  });
});
