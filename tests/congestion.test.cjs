const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calculate } = require('../congestion.js');
const data = require('../congestion-data.js');
const { config } = data;

test('levels use raw density at each boundary and only the score is capped', () => {
  const cases = [
    [0, 'VERY_LOW', 0], [23, 'VERY_LOW'], [24, 'LOW'],
    [47, 'LOW'], [48, 'MODERATE'], [75, 'MODERATE', 63],
    [83, 'MODERATE'], [84, 'HIGH'], [95, 'HIGH', 80],
    [119, 'HIGH', 100], [120, 'VERY_HIGH'], [150, 'VERY_HIGH', 100]
  ];
  for (const [currentVisitors, level, score] of cases) {
    const { overall } = calculate(config, { currentVisitors });
    assert.equal(overall.level.id, level);
    if (score !== undefined) assert.equal(overall.score, score);
  }
  assert.ok(calculate(config, { currentVisitors: 150 }).overall.density > 1.25);
  const larger = { ...config, area: { ...config.area, totalAreaPyeong: 120 } };
  assert.equal(calculate(larger, { currentVisitors: 75 }).overall.level.id, 'LOW');
});

test('invalid inputs, wait measurements and stale observations have separate handling', () => {
  const simulation = data.getObservation();
  assert.equal(calculate(config, simulation).waitMinutes, 5);
  assert.equal(calculate(config, { ...simulation, checkoutThroughputPerMinute: 0 }).waitMinutes, null);
  for (const currentVisitors of [-1, 0.5, '75', NaN, Infinity, null]) {
    assert.equal(calculate(config, { currentVisitors }).overall, null);
  }
  assert.equal(calculate({ ...config, area: { totalAreaPyeong: 60, usableAreaRatio: 0 } }, simulation).overall, null);
  const observedAt = '2026-12-07T03:00:00Z';
  const measured = { ...simulation, dataSource: 'sensor', observedAt };
  const now = Date.parse(observedAt);
  assert.equal(calculate(config, measured, now + config.staleAfterMs - 1).stale, false);
  assert.equal(calculate(config, measured, now + config.staleAfterMs).stale, true);
  assert.equal(calculate(config, { ...measured, observedAt: null }).live, false);
  assert.equal(calculate(config, { ...measured, dataSource: 'simulation' }).live, false);
});
