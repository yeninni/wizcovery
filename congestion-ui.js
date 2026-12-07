(() => {
  const missing = '정보 없음';
  const data = WizCongestionData;

  // Temporary pixel portraits until dedicated mascot artwork is available.
  const portrait = [
    '##............##', '###..........###', '.###........###.',
    '..###..RR..###..', '...##########...', '..############..',
    '.###W######W###.', '.###W######W###.', '##RR########RR##',
    '.#####NNNN#####.', '..####NNNN####..', '...##########...',
    '..##WWRRRRWW##..', '..##WWWWWWWW##..', '...#WWWWWWWW#...',
    '...####..####...'
  ];
  document.querySelectorAll('.congestion-mascot canvas').forEach((canvas, index) => {
    const context = canvas.getContext('2d');
    const colors = index === 0
      ? { '#': '#25232a', R: '#d41537', W: '#fff8f4', N: '#59515d' }
      : { '#': '#fffaf6', R: '#dc183c', W: '#29222a', N: '#29222a' };
    portrait.forEach((row, y) => [...row].forEach((pixel, x) => {
      if (!colors[pixel]) return;
      if (index === 1) {
        context.fillStyle = '#29222a';
        context.fillRect(x * 2, y * 2, 4, 4);
      }
    }));
    portrait.forEach((row, y) => [...row].forEach((pixel, x) => {
      if (!colors[pixel]) return;
      context.fillStyle = colors[pixel];
      context.fillRect(x * 2 + 1, y * 2 + 1, 2, 2);
    }));
  });

  function render() {
    const result = WizCongestion.calculate(data.config, data.getObservation());
    const { overall, waitMinutes, currentVisitors } = result;
    const level = overall?.level;
    const badge = document.querySelector('#congestion-level');
    badge.textContent = level?.label ?? missing;
    badge.style.setProperty('--status-color', level?.color ?? '#68707d');
    badge.dataset.level = level?.id ?? '';
    document.querySelector('#congestion-title').textContent = result.live && !result.stale
      ? '팀스토어 실시간 혼잡도' : '팀스토어 혼잡도';
    const source = document.querySelector('#congestion-source');
    source.textContent = result.dataSource === 'simulation' ? '시뮬레이션' : '측정 정보 없음';
    if (result.live) {
      const measured = new Date(result.observedAt).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
      source.textContent = (result.stale ? '최근 정보 / 갱신 지연 · ' : '측정 · ') + measured + ' · ' + result.dataSource;
    }
    const countLabel = currentVisitors === null ? missing : currentVisitors.toLocaleString('ko-KR') + '명';
    document.querySelector('#congestion-count').textContent = countLabel;
    document.querySelector('#congestion-score').textContent = overall ? overall.score + '점' : missing;
    document.querySelector('#congestion-wait').textContent =
      (waitMinutes === null ? missing : waitMinutes === 0 ? '0분' : waitMinutes < 1 ? '1분 미만' : '약 ' + Math.round(waitMinutes) + '분');
  }

  data.subscribe(render);
  setInterval(() => {
    if (data.getObservation()?.observedAt) render();
  }, 15_000);
  render();
})();
