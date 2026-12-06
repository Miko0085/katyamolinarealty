import fs from 'node:fs';
const dir = 'artifacts/qa/MOLINA-GLOBAL-AUDIT-001';
const raw = JSON.parse(fs.readFileSync(`${dir}/browser-results.json`, 'utf8'));
const replay = JSON.parse(fs.readFileSync(`${dir}/failed-request-diagnostic.json`, 'utf8'));
const replayErrors = replay.failures.reduce((counts, item) => { counts[item.failure || 'unknown'] = (counts[item.failure || 'unknown'] || 0) + 1; return counts; }, {});
const confirmedNonRequestFailures = raw.failures.filter((item) => item.http !== 200 || item.h1 !== 1 || item.overflow > 2 || item.errors?.length || item.badLocalResponses?.length || item.fatal);
const report = {
  sourceSnapshot: raw.sourceSnapshot,
  totalRouteViewportCasesIncludingRedirectSources: raw.checked,
  renderedPageCases: raw.results.filter((item) => item.status !== 'REDIRECT_SOURCE').length,
  redirectSourceInventoryCases: raw.results.filter((item) => item.status === 'REDIRECT_SOURCE').length,
  viewportWidths: raw.viewportWidths,
  breakpointRoutes: raw.breakpointRoutes,
  breakpointWidths: raw.breakpointWidths,
  rawRequestFailedObservations: raw.failures.length,
  originalHarnessErrorDetail: 'Request error codes were not stored in the initial full run; see replay of all 116 reported route/viewport cases below.',
  confirmedHttpH1OverflowJavaScriptFailures: confirmedNonRequestFailures.length,
  replayedRequestFailureCases: replay.cases,
  replayedRequestFailureEvents: replay.failures.length,
  replayedRequestFailureReasons: replayErrors,
  classification: confirmedNonRequestFailures.length === 0 && Object.keys(replayErrors).every((error) => error === 'net::ERR_ABORTED') ? 'PASS_WITH_NAVIGATION_CANCELLATIONS' : 'REVIEW_REQUIRED',
  notes: 'The raw run captured local requestfailed events for lazy images/fonts while immediately advancing to the next route. Static checks found all referenced local assets; screenshots decoded all image elements. Replay isolated only net::ERR_ABORTED and no 4xx/5xx or runtime/layout failures. Harness now excludes ERR_ABORTED from actual defect counts while retaining bad HTTP responses and non-abort failures.'
};
fs.writeFileSync(`${dir}/browser-results-classification.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
