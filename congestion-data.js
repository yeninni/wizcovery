const WizCongestionData = (() => {
  const config = {
    storeId: 'KT_MD_HOME',
    area: { totalAreaPyeong: 60, fixtureRatios: [0.25, 0.08, 0.07], areaVerified: false },
    staleAfterMs: 5 * 60 * 1000
  };
  let observation = {
    currentVisitors: 75,
    queueVisitors: 12,
    checkoutThroughputPerMinute: 2.4,
    dataSource: 'simulation',
    observedAt: null
  };
  const listeners = new Set();
  return {
    config,
    getObservation: () => observation,
    setObservation(next) {
      observation = next;
      listeners.forEach(listener => listener());
    },
    setArea(area) {
      Object.assign(config.area, area);
      listeners.forEach(listener => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  };
})();

if (typeof module !== 'undefined') module.exports = WizCongestionData;
