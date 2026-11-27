import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import ts from 'typescript';

const cwd = process.cwd();
const distDirName = process.env.NEXT_DIST_DIR || '.next';
const distDir = path.resolve(cwd, distDirName);
const reviewDir = path.join(distDir, 'IA', 'review');

const reportFile = path.join(reviewDir, 'report.json');
const previousReportFile = path.join(reviewDir, 'report.previous.json');
const diffReportFile = path.join(reviewDir, 'report.diff.json');
const summaryFile = path.join(reviewDir, 'summary.json');

const successPolicy = {
  build: true,
  typescriptErrors: 0,
  eslintErrors: 0,
  warningsBlock: false,
};

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function exists(filePath) {
  return fs.existsSync(filePath);
}

function nowIso() {
  return new Date().toISOString();
}

function nowMs() {
  return Date.now();
}

function relative(filePath) {
  return path.relative(cwd, filePath);
}

function safeReadJson(filePath) {
  if (!exists(filePath)) {
    return null;
  }

  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function writeJson(filePath, data) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function normalizeText(value) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ');
}

function makeHash(input) {
  return crypto.createHash('sha1').update(input).digest('hex');
}

function makeIssueId(parts) {
  return makeHash(parts.map((part) => normalizeText(part)).join('|'));
}

function run(cmd, args, { inherit = false, env = {} } = {}) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, {
      cwd,
      env: { ...process.env, ...env },
      shell: process.platform === 'win32',
      stdio: inherit ? 'inherit' : ['ignore', 'pipe', 'pipe'],
    });

    if (inherit) {
      child.on('close', (code) => {
        resolve({ code: code ?? 1, out: '', err: '' });
      });
      return;
    }

    let out = '';
    let err = '';

    child.stdout.on('data', (chunk) => {
      out += chunk.toString();
    });

    child.stderr.on('data', (chunk) => {
      err += chunk.toString();
    });

    child.on('close', (code) => {
      resolve({ code: code ?? 1, out, err });
    });
  });
}

function startSpinner(label) {
  const frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
  let index = 0;
  process.stdout.write(`${label}\n`);

  const timer = setInterval(() => {
    process.stdout.write(`\r${frames[index++ % frames.length]} executando...`);
  }, 80);

  return () => {
    clearInterval(timer);
    process.stdout.write('\r');
    process.stdout.write(' '.repeat(80));
    process.stdout.write('\r');
  };
}

async function resolveCommand(command, args = ['--version']) {
  const result = await run(command, args);
  return result.code === 0;
}

function getTsConfigPath() {
  return ts.findConfigFile(cwd, ts.sys.fileExists, 'tsconfig.json');
}

function formatTsDiagnostic(diagnostic) {
  const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');
  const category = ts.DiagnosticCategory[diagnostic.category] ?? 'Unknown';

  let filePath = null;
  let line = null;
  let column = null;

  if (diagnostic.file && typeof diagnostic.start === 'number') {
    const position = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
    filePath = relative(diagnostic.file.fileName);
    line = position.line + 1;
    column = position.character + 1;
  }

  return {
    code: diagnostic.code,
    category,
    message,
    filePath,
    line,
    column,
  };
}

function mapTsCategoryToSeverity(category) {
  if (category === 'Error') {
    return 'blocking';
  }

  if (category === 'Warning') {
    return 'warning';
  }

  return 'non_blocking';
}

function mapTsDiagnosticToIssue(diagnostic) {
  const filePath = diagnostic.filePath || null;
  const line = diagnostic.line || null;
  const column = diagnostic.column || null;
  const message = normalizeText(diagnostic.message);
  const code = diagnostic.code ?? null;
  const severity = mapTsCategoryToSeverity(diagnostic.category);

  const id = makeIssueId(['typescript', code, filePath, line, column, message]);

  return {
    id,
    fingerprint: `typescript:${code}:${filePath || 'unknown'}:${line || 0}:${column || 0}`,
    source: 'typescript',
    severity,
    kind: 'type_error',
    filePath,
    line,
    column,
    code,
    ruleId: null,
    category: diagnostic.category,
    message,
    blocking: severity === 'blocking',
  };
}

function getTsDiagnostics() {
  const configPath = getTsConfigPath();

  if (!configPath) {
    return {
      ok: false,
      error: 'tsconfig.json não encontrado',
      diagnostics: [],
      configPath: null,
    };
  }

  const configFile = ts.readConfigFile(configPath, ts.sys.readFile);

  if (configFile.error) {
    return {
      ok: false,
      error: ts.flattenDiagnosticMessageText(configFile.error.messageText, '\n'),
      diagnostics: [],
      configPath: relative(configPath),
    };
  }

  const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, path.dirname(configPath));

  if (parsed.errors?.length) {
    return {
      ok: false,
      error: 'Falha ao parsear tsconfig.json',
      diagnostics: parsed.errors.map(formatTsDiagnostic),
      configPath: relative(configPath),
    };
  }

  const startedAt = nowMs();

  const program = ts.createProgram({
    rootNames: parsed.fileNames,
    options: parsed.options,
    projectReferences: parsed.projectReferences,
  });

  const diagnostics = ts.getPreEmitDiagnostics(program).map(formatTsDiagnostic);
  const finishedAt = nowMs();

  return {
    ok: diagnostics.length === 0,
    error: null,
    diagnostics,
    configPath: relative(configPath),
    metrics: {
      durationMs: finishedAt - startedAt,
      fileCount: parsed.fileNames.length,
    },
  };
}

function mapEslintSeverity(severity) {
  if (severity === 2) {
    return 'blocking';
  }

  if (severity === 1) {
    return 'warning';
  }

  return 'non_blocking';
}

function mapEslintMessageKind(message) {
  if (!message.ruleId) {
    return 'lint_error';
  }

  if (message.ruleId.includes('import')) {
    return 'imports';
  }

  if (message.ruleId.includes('react-hooks')) {
    return 'hooks';
  }

  if (message.ruleId.includes('@typescript-eslint')) {
    return 'typescript_lint';
  }

  return 'lint_rule';
}

function mapEslintMessageToIssue(filePath, message) {
  const normalizedFilePath = filePath || null;
  const normalizedMessage = normalizeText(message.message);
  const ruleId = message.ruleId ?? null;
  const line = message.line ?? null;
  const column = message.column ?? null;
  const severity = mapEslintSeverity(message.severity);

  const id = makeIssueId(['eslint', ruleId, normalizedFilePath, line, column, normalizedMessage]);

  return {
    id,
    fingerprint: `eslint:${ruleId || 'unknown'}:${normalizedFilePath || 'unknown'}:${line || 0}:${column || 0}`,
    source: 'eslint',
    severity,
    kind: mapEslintMessageKind(message),
    filePath: normalizedFilePath,
    line,
    column,
    code: null,
    ruleId,
    category: severity === 'blocking' ? 'Error' : 'Warning',
    message: normalizedMessage,
    blocking: severity === 'blocking',
  };
}

async function getEslintReport() {
  const startedAt = nowMs();
  const result = await run('npx', ['eslint', '.', '-f', 'json']);
  const finishedAt = nowMs();

  if (!result.out.trim()) {
    return {
      ok: false,
      error: result.err.trim() || `eslint finalizou com código ${result.code}`,
      results: [],
      metrics: {
        durationMs: finishedAt - startedAt,
      },
    };
  }

  let parsed;

  try {
    parsed = JSON.parse(result.out);
  } catch {
    return {
      ok: false,
      error: 'Falha ao parsear saída JSON do eslint',
      results: [],
      raw: result.out,
      metrics: {
        durationMs: finishedAt - startedAt,
      },
    };
  }

  const results = parsed.map((fileResult) => ({
    filePath: relative(fileResult.filePath),
    errorCount: fileResult.errorCount || 0,
    warningCount: fileResult.warningCount || 0,
    fatalErrorCount: fileResult.fatalErrorCount || 0,
    fixableErrorCount: fileResult.fixableErrorCount || 0,
    fixableWarningCount: fileResult.fixableWarningCount || 0,
    messages: (fileResult.messages || []).map((message) => ({
      ruleId: message.ruleId ?? null,
      severity: message.severity,
      message: message.message,
      line: message.line ?? null,
      column: message.column ?? null,
      endLine: message.endLine ?? null,
      endColumn: message.endColumn ?? null,
    })),
  }));

  const ok = results.every((item) => item.errorCount === 0 && item.fatalErrorCount === 0);

  return {
    ok,
    error: null,
    results,
    metrics: {
      durationMs: finishedAt - startedAt,
      fileCount: results.length,
    },
  };
}

async function ensurePreconditions() {
  const startedAt = nowMs();

  const hasNext = await resolveCommand('npx', ['next', '--version']);
  if (!hasNext) {
    return {
      ok: false,
      error: 'Next.js não está disponível via npx',
      durationMs: nowMs() - startedAt,
    };
  }

  const hasEslint = await resolveCommand('npx', ['eslint', '--version']);
  if (!hasEslint) {
    return {
      ok: false,
      error: 'ESLint não está disponível via npx',
      durationMs: nowMs() - startedAt,
    };
  }

  const tsConfigPath = getTsConfigPath();
  if (!tsConfigPath || !exists(tsConfigPath)) {
    return {
      ok: false,
      error: 'tsconfig.json não encontrado',
      durationMs: nowMs() - startedAt,
    };
  }

  return {
    ok: true,
    error: null,
    tsconfig: relative(tsConfigPath),
    durationMs: nowMs() - startedAt,
  };
}

function classifyBuildFailure(rawText) {
  const text = normalizeText(rawText).toLowerCase();

  if (!text) {
    return 'unknown';
  }

  if (text.includes('module not found') || text.includes("can't resolve")) {
    return 'module_resolution';
  }

  if (text.includes('type error') || text.includes('typescript')) {
    return 'typescript';
  }

  if (text.includes('eslint')) {
    return 'eslint';
  }

  if (text.includes('failed to compile')) {
    return 'compile_failure';
  }

  if (text.includes('out of memory') || text.includes('heap')) {
    return 'memory';
  }

  if (text.includes('enoent') || text.includes('eacces') || text.includes('permission')) {
    return 'environment';
  }

  return 'unknown';
}

function summarizeBuildText(text) {
  const lines = String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(-20);

  return lines.join('\n').slice(0, 4000);
}

async function runIsolatedBuild() {
  ensureDir(distDir);

  const startedAt = nowIso();
  const startedMs = nowMs();
  const stop = startSpinner(`BUILD ISOLADO -> ${distDirName}`);

  const result = await run('npx', ['next', 'build', '--turbopack'], {
    inherit: false,
    env: {
      NEXT_DIST_DIR: distDirName,
    },
  });

  stop();

  const finishedAt = nowIso();
  const durationMs = nowMs() - startedMs;
  const combinedOutput = [result.out, result.err].filter(Boolean).join('\n');
  const buildOk = result.code === 0 && exists(distDir);

  return {
    ok: buildOk,
    startedAt,
    finishedAt,
    durationMs,
    distDir: distDirName,
    absoluteDistDir: distDir,
    command: 'npx next build --turbopack',
    exitCode: result.code,
    failureType: buildOk ? null : classifyBuildFailure(combinedOutput),
    stdoutSummary: summarizeBuildText(result.out),
    stderrSummary: summarizeBuildText(result.err),
  };
}

function buildIssuesFromTs(tsReport) {
  return (tsReport.diagnostics || []).map(mapTsDiagnosticToIssue);
}

function buildIssuesFromEslint(eslintReport) {
  const issues = [];

  for (const fileResult of eslintReport.results || []) {
    for (const message of fileResult.messages || []) {
      issues.push(mapEslintMessageToIssue(fileResult.filePath, message));
    }
  }

  return issues;
}

function buildFileSummary(issues) {
  const filesMap = new Map();

  for (const issue of issues) {
    const filePath = issue.filePath || '__global__';

    if (!filesMap.has(filePath)) {
      filesMap.set(filePath, {
        filePath: issue.filePath,
        typescriptErrors: 0,
        eslintErrors: 0,
        eslintWarnings: 0,
        totalIssues: 0,
        blocking: false,
      });
    }

    const file = filesMap.get(filePath);
    file.totalIssues += 1;

    if (issue.source === 'typescript' && issue.severity === 'blocking') {
      file.typescriptErrors += 1;
    }

    if (issue.source === 'eslint' && issue.severity === 'blocking') {
      file.eslintErrors += 1;
    }

    if (issue.source === 'eslint' && issue.severity === 'warning') {
      file.eslintWarnings += 1;
    }

    if (issue.blocking) {
      file.blocking = true;
    }
  }

  return Array.from(filesMap.values()).sort((a, b) => {
    if (b.blocking !== a.blocking) {
      return Number(b.blocking) - Number(a.blocking);
    }

    if (b.typescriptErrors !== a.typescriptErrors) {
      return b.typescriptErrors - a.typescriptErrors;
    }

    if (b.eslintErrors !== a.eslintErrors) {
      return b.eslintErrors - a.eslintErrors;
    }

    if (b.totalIssues !== a.totalIssues) {
      return b.totalIssues - a.totalIssues;
    }

    return String(a.filePath || '').localeCompare(String(b.filePath || ''));
  });
}

function countIssues(issues) {
  return {
    typescriptErrors: issues.filter(
      (issue) => issue.source === 'typescript' && issue.severity === 'blocking',
    ).length,
    eslintErrors: issues.filter(
      (issue) => issue.source === 'eslint' && issue.severity === 'blocking',
    ).length,
    eslintWarnings: issues.filter(
      (issue) => issue.source === 'eslint' && issue.severity === 'warning',
    ).length,
    totalBlocking: issues.filter((issue) => issue.blocking).length,
    totalIssues: issues.length,
  };
}

function getPrimaryFailure({ build, counts, preconditions }) {
  if (!preconditions.ok) {
    return 'preconditions';
  }

  if (!build.ok) {
    return 'build';
  }

  if (counts.typescriptErrors > 0) {
    return 'typescript';
  }

  if (counts.eslintErrors > 0) {
    return 'eslint';
  }

  if (counts.eslintWarnings > 0) {
    return 'warnings';
  }

  return null;
}

function getRecommendedAction({ primaryFailure, files }) {
  if (primaryFailure === 'preconditions') {
    return 'fix_environment_or_project_configuration';
  }

  if (primaryFailure === 'build') {
    return 'inspect_build_error_output';
  }

  if (primaryFailure === 'typescript') {
    return 'fix_blocking_type_errors';
  }

  if (primaryFailure === 'eslint') {
    return 'fix_blocking_lint_errors';
  }

  if (primaryFailure === 'warnings') {
    return 'review_lint_warnings';
  }

  if (files.length === 0) {
    return 'stop';
  }

  return 'stop';
}

function getNextStep({ primaryFailure, files, build }) {
  const topFiles = files
    .filter((file) => file.filePath)
    .slice(0, 5)
    .map((file) => file.filePath);

  if (primaryFailure === 'preconditions') {
    return {
      priority: 1,
      target: 'environment',
      action: 'fix_environment_or_project_configuration',
      files: [],
    };
  }

  if (primaryFailure === 'build') {
    return {
      priority: 1,
      target: 'build',
      action: 'inspect_build_error_output',
      files: [],
      failureType: build.failureType,
    };
  }

  if (primaryFailure === 'typescript') {
    return {
      priority: 1,
      target: 'typescript',
      action: 'fix_blocking_type_errors',
      files: topFiles,
    };
  }

  if (primaryFailure === 'eslint') {
    return {
      priority: 1,
      target: 'eslint',
      action: 'fix_blocking_lint_errors',
      files: topFiles,
    };
  }

  if (primaryFailure === 'warnings') {
    return {
      priority: 2,
      target: 'eslint',
      action: 'review_lint_warnings',
      files: topFiles,
    };
  }

  return {
    priority: 0,
    target: 'none',
    action: 'stop',
    files: [],
  };
}

function getShouldRetry({ primaryFailure }) {
  if (primaryFailure === 'preconditions') {
    return false;
  }

  if (primaryFailure === 'build') {
    return false;
  }

  if (primaryFailure === 'typescript') {
    return false;
  }

  if (primaryFailure === 'eslint') {
    return false;
  }

  return false;
}

function buildStages({ preconditions, build, counts }) {
  return {
    preconditions: {
      ok: preconditions.ok,
      durationMs: preconditions.durationMs,
      error: preconditions.error || null,
    },
    build: {
      ok: build.ok,
      exitCode: build.exitCode,
      durationMs: build.durationMs,
      failureType: build.failureType,
    },
    typescript: {
      ok: counts.typescriptErrors === 0,
      errorCount: counts.typescriptErrors,
    },
    eslint: {
      ok: counts.eslintErrors === 0,
      errorCount: counts.eslintErrors,
      warningCount: counts.eslintWarnings,
    },
  };
}

function mapIssuesById(issues) {
  const map = new Map();

  for (const issue of issues || []) {
    map.set(issue.id, issue);
  }

  return map;
}

function computeDiff(currentReport, previousReport) {
  const currentIssues = currentReport.issues || [];
  const previousIssues = previousReport?.issues || [];

  const currentMap = mapIssuesById(currentIssues);
  const previousMap = mapIssuesById(previousIssues);

  const newIssues = [];
  const resolvedIssues = [];
  const persistentIssues = [];

  for (const issue of currentIssues) {
    if (!previousMap.has(issue.id)) {
      newIssues.push(issue);
    } else {
      persistentIssues.push(issue);
    }
  }

  for (const issue of previousIssues) {
    if (!currentMap.has(issue.id)) {
      resolvedIssues.push(issue);
    }
  }

  return {
    previousRunId: previousReport?.runId || null,
    currentRunId: currentReport.runId,
    counts: {
      newIssues: newIssues.length,
      resolvedIssues: resolvedIssues.length,
      persistentIssues: persistentIssues.length,
    },
    newIssues: newIssues.slice(0, 50),
    resolvedIssues: resolvedIssues.slice(0, 50),
    persistentIssues: persistentIssues.slice(0, 50),
  };
}

function buildSummaryJson(report, diff) {
  const topFiles = report.files
    .filter((file) => file.filePath)
    .slice(0, 10)
    .map((file) => file.filePath);

  return {
    status: report.status,
    primaryFailure: report.primaryFailure,
    recommendedAction: report.recommendedAction,
    build: {
      ok: report.build.ok,
      failureType: report.build.failureType,
    },
    counts: {
      typescriptErrors: report.summary.typescriptErrors,
      eslintErrors: report.summary.eslintErrors,
      eslintWarnings: report.summary.eslintWarnings,
      totalBlocking: report.summary.totalBlocking,
    },
    diff: {
      newIssues: diff.counts.newIssues,
      resolvedIssues: diff.counts.resolvedIssues,
      persistentIssues: diff.counts.persistentIssues,
    },
    nextStep: report.nextStep,
    distDir: report.environment.distDir,
    files: {
      top: topFiles,
    },
    output: {
      report: report.output.file,
      diff: report.output.diffFile,
      summary: report.output.summaryFile,
    },
  };
}

function detectStatus({ build, counts }) {
  const blocking = !build.ok || counts.typescriptErrors > 0 || counts.eslintErrors > 0;
  return blocking ? 'failed' : 'passed';
}

function archiveCurrentReportIfExists() {
  if (!exists(reportFile)) {
    return;
  }

  try {
    fs.copyFileSync(reportFile, previousReportFile);
  } catch {
    return;
  }
}

async function main() {
  ensureDir(reviewDir);
  archiveCurrentReportIfExists();

  const previousReport = safeReadJson(previousReportFile);
  const runStartedMs = nowMs();

  const baseReport = {
    generatedAt: nowIso(),
    runId: makeHash(`${nowIso()}|${process.pid}|${Math.random()}`),
    status: 'failed',
    primaryFailure: null,
    shouldRetry: false,
    recommendedAction: null,
    environment: {
      nodeVersion: process.version,
      platform: process.platform,
      release: os.release(),
      arch: process.arch,
      cwd,
      distDir: distDirName,
      absoluteDistDir: distDir,
      nextDistDirEnv: process.env.NEXT_DIST_DIR || null,
    },
    timing: {
      preconditionsMs: 0,
      buildMs: 0,
      typescriptMs: 0,
      eslintMs: 0,
      totalMs: 0,
    },
    policy: {
      successRequires: {
        build: successPolicy.build,
        typescriptErrors: successPolicy.typescriptErrors,
        eslintErrors: successPolicy.eslintErrors,
      },
      warningsBlock: successPolicy.warningsBlock,
    },
    output: {
      directory: reviewDir,
      file: reportFile,
      previousFile: previousReportFile,
      diffFile: diffReportFile,
      summaryFile,
    },
    preconditions: null,
    build: null,
    stages: null,
    typescript: null,
    eslint: null,
    summary: null,
    files: [],
    issues: [],
    nextStep: null,
  };

  const preconditions = await ensurePreconditions();
  baseReport.preconditions = preconditions;
  baseReport.timing.preconditionsMs = preconditions.durationMs || 0;

  if (!preconditions.ok) {
    baseReport.primaryFailure = 'preconditions';
    baseReport.recommendedAction = 'fix_environment_or_project_configuration';
    baseReport.shouldRetry = false;
    baseReport.build = {
      ok: false,
      startedAt: null,
      finishedAt: null,
      durationMs: 0,
      distDir: distDirName,
      absoluteDistDir: distDir,
      command: 'npx next build --turbopack',
      exitCode: 1,
      failureType: 'environment',
      stdoutSummary: '',
      stderrSummary: preconditions.error,
    };
    baseReport.stages = buildStages({
      preconditions,
      build: baseReport.build,
      counts: {
        typescriptErrors: 0,
        eslintErrors: 0,
        eslintWarnings: 0,
      },
    });
    baseReport.summary = {
      ok: false,
      stage: 'preconditions',
      reason: preconditions.error,
      typescriptErrors: 0,
      eslintErrors: 0,
      eslintWarnings: 0,
      totalBlocking: 1,
      totalIssues: 0,
    };
    baseReport.nextStep = {
      priority: 1,
      target: 'environment',
      action: 'fix_environment_or_project_configuration',
      files: [],
    };
    baseReport.timing.totalMs = nowMs() - runStartedMs;

    writeJson(reportFile, baseReport);
    const diff = computeDiff(baseReport, previousReport);
    writeJson(diffReportFile, diff);
    writeJson(summaryFile, buildSummaryJson(baseReport, diff));

    process.stdout.write(`STATUS: FAILED\n`);
    process.stdout.write(`PRIMARY_FAILURE: PRECONDITIONS\n`);
    process.stdout.write(`REASON: ${preconditions.error}\n`);
    process.stdout.write(`REPORT: ${reportFile}\n`);
    process.stdout.write(`SUMMARY: ${summaryFile}\n`);
    process.exit(1);
  }

  const build = await runIsolatedBuild();
  ensureDir(reviewDir);
  baseReport.build = build;
  baseReport.timing.buildMs = build.durationMs || 0;

  let tsReport = {
    ok: true,
    error: null,
    diagnostics: [],
    configPath: preconditions.tsconfig || null,
    metrics: {
      durationMs: 0,
      fileCount: 0,
    },
  };

  let eslintReport = {
    ok: true,
    error: null,
    results: [],
    metrics: {
      durationMs: 0,
      fileCount: 0,
    },
  };

  if (build.ok) {
    const stop = startSpinner('CHECKUP');
    tsReport = getTsDiagnostics();
    eslintReport = await getEslintReport();
    stop();
  }

  baseReport.typescript = tsReport;
  baseReport.eslint = eslintReport;
  baseReport.timing.typescriptMs = tsReport.metrics?.durationMs || 0;
  baseReport.timing.eslintMs = eslintReport.metrics?.durationMs || 0;

  const issues = [...buildIssuesFromTs(tsReport), ...buildIssuesFromEslint(eslintReport)];

  const files = buildFileSummary(issues);
  const counts = countIssues(issues);
  const primaryFailure = getPrimaryFailure({
    build,
    counts,
    preconditions,
  });
  const recommendedAction = getRecommendedAction({
    primaryFailure,
    files,
  });
  const nextStep = getNextStep({
    primaryFailure,
    files,
    build,
  });
  const shouldRetry = getShouldRetry({
    primaryFailure,
  });
  const status = detectStatus({
    build,
    counts,
  });

  baseReport.status = status;
  baseReport.primaryFailure = primaryFailure;
  baseReport.recommendedAction = recommendedAction;
  baseReport.shouldRetry = shouldRetry;
  baseReport.files = files;
  baseReport.issues = issues;
  baseReport.nextStep = nextStep;
  baseReport.stages = buildStages({
    preconditions,
    build,
    counts,
  });
  baseReport.summary = {
    ok: status === 'passed',
    stage: status === 'passed' ? 'completed' : primaryFailure,
    reason: status === 'passed' ? null : 'foram encontrados erros no checkup',
    typescriptErrors: counts.typescriptErrors,
    eslintErrors: counts.eslintErrors,
    eslintWarnings: counts.eslintWarnings,
    totalBlocking: counts.totalBlocking,
    totalIssues: counts.totalIssues,
  };
  baseReport.timing.totalMs = nowMs() - runStartedMs;

  writeJson(reportFile, baseReport);

  const diff = computeDiff(baseReport, previousReport);
  writeJson(diffReportFile, diff);
  writeJson(summaryFile, buildSummaryJson(baseReport, diff));

  process.stdout.write(`STATUS: ${status.toUpperCase()}\n`);
  process.stdout.write(`PRIMARY_FAILURE: ${String(primaryFailure || 'none').toUpperCase()}\n`);
  process.stdout.write(
    `RECOMMENDED_ACTION: ${String(recommendedAction || 'stop').toUpperCase()}\n`,
  );
  process.stdout.write(`BUILD: ${build.ok ? 'OK' : 'FAILED'}\n`);
  process.stdout.write(`TS_ERRORS: ${counts.typescriptErrors}\n`);
  process.stdout.write(`ESLINT_ERRORS: ${counts.eslintErrors}\n`);
  process.stdout.write(`ESLINT_WARNINGS: ${counts.eslintWarnings}\n`);
  process.stdout.write(`NEW_ISSUES: ${diff.counts.newIssues}\n`);
  process.stdout.write(`RESOLVED_ISSUES: ${diff.counts.resolvedIssues}\n`);
  process.stdout.write(`PERSISTENT_ISSUES: ${diff.counts.persistentIssues}\n`);
  process.stdout.write(`REPORT: ${reportFile}\n`);
  process.stdout.write(`SUMMARY: ${summaryFile}\n`);

  if (status === 'passed') {
    process.exit(0);
  }

  process.exit(1);
}

main();
