export function computePercentDelta(before, after) {
  if (typeof before !== 'number' || typeof after !== 'number') return null;
  if (before === 0) return after === 0 ? 0 : null;
  return Math.round(((after - before) / before) * 1000) / 10;
}

export function formatDeltaString(before, after, unit = '') {
  const pct = computePercentDelta(before, after);
  const diff =
    typeof before === 'number' && typeof after === 'number'
      ? Math.round((after - before) * 100) / 100
      : null;
  if (pct === null || diff === null) return 'n/a';
  const sign = diff > 0 ? '+' : '';
  const pctSign = pct > 0 ? '+' : '';
  return `${sign}${diff}${unit} (${pctSign}${pct}%)`;
}

export function evaluatePerfBudgets(metrics, budgets) {
  const failures = [];
  if (
    typeof budgets.maxEntryJsGzipKB === 'number' &&
    typeof metrics.entryJsGzipKB === 'number' &&
    metrics.entryJsGzipKB > budgets.maxEntryJsGzipKB
  ) {
    failures.push(
      `Entry JS gzip ${metrics.entryJsGzipKB} KB exceeds budget ${budgets.maxEntryJsGzipKB} KB`
    );
  }
  if (
    typeof budgets.maxDesktopLcpMs === 'number' &&
    typeof metrics.desktopLcpMs === 'number' &&
    metrics.desktopLcpMs > budgets.maxDesktopLcpMs
  ) {
    failures.push(
      `Desktop LCP ${metrics.desktopLcpMs} ms exceeds budget ${budgets.maxDesktopLcpMs} ms`
    );
  }
  if (
    typeof budgets.maxDesktopCls === 'number' &&
    typeof metrics.desktopCls === 'number' &&
    metrics.desktopCls > budgets.maxDesktopCls
  ) {
    failures.push(`Desktop CLS ${metrics.desktopCls} exceeds budget ${budgets.maxDesktopCls}`);
  }
  if (
    typeof budgets.minFlyAvgFps === 'number' &&
    typeof metrics.flyAvgFps === 'number' &&
    metrics.flyAvgFps < budgets.minFlyAvgFps
  ) {
    failures.push(`Fly 3D avg FPS ${metrics.flyAvgFps} below budget ${budgets.minFlyAvgFps}`);
  }
  if (
    typeof budgets.maxSvgChildNodes === 'number' &&
    typeof metrics.svgChildNodes === 'number' &&
    metrics.svgChildNodes > budgets.maxSvgChildNodes
  ) {
    failures.push(
      `Elevation SVG child node count ${metrics.svgChildNodes} exceeds budget ${budgets.maxSvgChildNodes}`
    );
  }
  return {
    passed: failures.length === 0,
    failures,
  };
}

export function formatComparisonMarkdown(baseline, current) {
  const rows = [
    [
      'Desktop LCP (ms)',
      baseline?.unthrottled?.coldLoad?.lcpMs,
      current?.unthrottled?.coldLoad?.lcpMs,
      ' ms',
    ],
    [
      'Desktop Stage 1 Fetch Start (ms)',
      baseline?.unthrottled?.coldLoad?.stage1StartMs,
      current?.unthrottled?.coldLoad?.stage1StartMs,
      ' ms',
    ],
    [
      'Throttled 4x CPU LCP (ms)',
      baseline?.throttled?.coldLoad?.lcpMs,
      current?.throttled?.coldLoad?.lcpMs,
      ' ms',
    ],
    [
      'Throttled Stage 1 Fetch Start (ms)',
      baseline?.throttled?.coldLoad?.stage1StartMs,
      current?.throttled?.coldLoad?.stage1StartMs,
      ' ms',
    ],
    [
      'Throttled 4x CPU TBT (ms)',
      baseline?.throttled?.coldLoad?.tbtMs,
      current?.throttled?.coldLoad?.tbtMs,
      ' ms',
    ],
    [
      'Desktop CLS',
      baseline?.unthrottled?.coldLoad?.cls,
      current?.unthrottled?.coldLoad?.cls,
      '',
    ],
    [
      'Fly Trail 3D Avg FPS (Desktop ANGLE)',
      baseline?.unthrottled?.flyStats?.avgFps,
      current?.unthrottled?.flyStats?.avgFps,
      ' fps',
    ],
    [
      'Fly Trail 3D Avg FPS (4x CPU ANGLE)',
      baseline?.throttled?.flyStats?.avgFps,
      current?.throttled?.flyStats?.avgFps,
      ' fps',
    ],
    [
      'Fly Trail 3D p95 Frame (ms)',
      baseline?.unthrottled?.flyStats?.p95FrameMs,
      current?.unthrottled?.flyStats?.p95FrameMs,
      ' ms',
    ],
    [
      '60-Move SVG Scrub Sync (ms)',
      baseline?.unthrottled?.scrubStats?.syncTotalMs,
      current?.unthrottled?.scrubStats?.syncTotalMs,
      ' ms',
    ],
    [
      'Elevation Chart SVG Child Nodes',
      baseline?.unthrottled?.scrubStats?.svgChildNodes,
      current?.unthrottled?.scrubStats?.svgChildNodes,
      '',
    ],
  ];

  const lines = [
    '| Metric | Baseline | Current | Delta |',
    '| :--- | :---: | :---: | :---: |',
  ];
  for (const [label, b, c, unit] of rows) {
    if (b === undefined && c === undefined) continue;
    lines.push(
      `| ${label} | ${b ?? 'n/a'} | ${c ?? 'n/a'} | ${formatDeltaString(b, c, unit)} |`
    );
  }
  return lines.join('\n');
}
