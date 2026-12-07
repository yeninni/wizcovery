const WizCongestion = (() => {
  const levels = [
    { max: 0.2, id: 'VERY_LOW', label: '매우 여유', color: '#16A34A', advice: '지금 방문하기 좋아요.' },
    { max: 0.4, id: 'LOW', label: '여유', color: '#65A30D', advice: '지금 방문하기 좋아요.' },
    { max: 0.7, id: 'MODERATE', label: '보통', color: '#CA8A04', advice: '매장 안이 다소 붐빌 수 있어요.' },
    { max: 1, id: 'HIGH', label: '혼잡', color: '#EA580C', advice: '혼잡도가 낮아진 후 방문하는 것을 추천해요.' },
    { max: Infinity, id: 'VERY_HIGH', label: '매우 혼잡', color: '#DC2626', advice: '방문 시간 조정을 추천해요.' }
  ];
  const positive = value => Number.isFinite(value) && value > 0;
  const count = value => Number.isSafeInteger(value) && value >= 0;
  const ratio = value => positive(value) && value <= 1;

  function measure(visitors, areaSqm) {
    if (!count(visitors) || !positive(areaSqm)) return null;
    const density = visitors / areaSqm;
    return {
      visitors, areaSqm, density,
      score: Math.min(100, Math.round(density * 100)),
      level: levels.find(level => density < level.max) ?? levels.at(-1)
    };
  }

  function calculate(config, observation = {}, now = Date.now()) {
    observation ??= {};
    const { totalAreaPyeong, fixtureRatios } = config.area;
    const usableAreaRatio = config.area.usableAreaRatio ??
      (fixtureRatios?.every(ratio) ? 1 - fixtureRatios.reduce((sum, share) => sum + share, 0) : null);
    const usableAreaSqm = positive(totalAreaPyeong) && ratio(usableAreaRatio)
      ? totalAreaPyeong * 3.305785 * usableAreaRatio : null;
    const overall = measure(observation.currentVisitors, usableAreaSqm);
    const waitMinutes = count(observation.queueVisitors) && positive(observation.checkoutThroughputPerMinute)
      ? observation.queueVisitors / observation.checkoutThroughputPerMinute : null;
    const observedAt = typeof observation.observedAt === 'string' ? Date.parse(observation.observedAt) : NaN;
    const live = Boolean(observation.dataSource && observation.dataSource !== 'simulation' && Number.isFinite(observedAt));
    return {
      overall, dataSource: observation.dataSource, observedAt, live,
      currentVisitors: count(observation.currentVisitors) ? observation.currentVisitors : null,
      waitMinutes: Number.isFinite(waitMinutes) ? waitMinutes : null,
      stale: live && now - observedAt >= config.staleAfterMs
    };
  }

  return { calculate };
})();

if (typeof module !== 'undefined') module.exports = WizCongestion;
