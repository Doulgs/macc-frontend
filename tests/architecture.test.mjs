import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root = path.resolve(import.meta.dirname, '..');
const config = ts.parseJsonConfigFileContent(
  ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile).config,
  ts.sys,
  root,
);
const sourceRoot = path.join(root, 'src') + path.sep;
const files = config.fileNames.filter((file) => file.startsWith(sourceRoot));
const graph = new Map();
for (const file of files) {
  const imports = [];
  const source = ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  function visit(node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const specifier = node.moduleSpecifier.text;
      const target = ts.resolveModuleName(specifier, file, config.options, ts.sys).resolvedModule
        ?.resolvedFileName;
      if (target?.startsWith(sourceRoot)) imports.push(target);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  graph.set(file, imports);
}
const relative = (file) => path.relative(sourceRoot, file).replaceAll(path.sep, '/');

test('source imports have no circular dependencies, including type imports', () => {
  const active = new Set(),
    visited = new Set(),
    stack = [];
  function walk(file) {
    assert.ok(!active.has(file), `Import cycle: ${[...stack, file].map(relative).join(' -> ')}`);
    if (visited.has(file)) return;
    active.add(file);
    stack.push(file);
    for (const target of graph.get(file) ?? []) walk(target);
    stack.pop();
    active.delete(file);
    visited.add(file);
  }
  for (const file of files) walk(file);
});

test('UI and module imports respect public domain boundaries', () => {
  for (const [file, imports] of graph) {
    const owner = relative(file);
    for (const target of imports) {
      const dependency = relative(target);
      if (owner.startsWith('components/ui/'))
        assert.ok(
          !dependency.startsWith('modules/'),
          `${owner} imports business domain ${dependency}`,
        );
      const ownerModule = /^modules\/([^/]+)\//.exec(owner)?.[1];
      const dependencyModule = /^modules\/([^/]+)\//.exec(dependency)?.[1];
      if (dependencyModule && dependencyModule !== ownerModule)
        assert.equal(
          dependency,
          `modules/${dependencyModule}/index.ts`,
          `${owner} deep-imports ${dependency}`,
        );
    }
  }
});

test('generic UI does not send HTTP requests', () => {
  for (const file of files.filter((file) => relative(file).startsWith('components/ui/'))) {
    const source = ts.createSourceFile(
      file,
      readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    );
    function visit(node) {
      if (ts.isCallExpression(node)) {
        const expression = node.expression.getText(source);
        assert.ok(
          !/^(fetch|axios(?:\.|$)|api\.(get|post|patch|put|delete))/.test(expression),
          `${relative(file)} sends HTTP through ${expression}`,
        );
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
});

// Public page URLs captured before the route-group migration.
const originalRoutes = [
  '/',
  '/aceitar-convite/[token]',
  '/automacoes',
  '/cadastro',
  '/catalogo',
  '/clientes',
  '/clientes/[id]',
  '/configuracao-inicial',
  '/configuracoes/aparencia',
  '/configuracoes/categorias',
  '/configuracoes/workspaces',
  '/configuracoes/equipe',
  '/confirmar-email',
  '/dashboard',
  '/financeiro/a-pagar',
  '/financeiro/a-pagar/[id]',
  '/financeiro/a-receber',
  '/financeiro/a-receber/[id]',
  '/financeiro/contas',
  '/financeiro/contas/[id]',
  '/financeiro/fluxo-de-caixa',
  '/financeiro/transacoes',
  '/financeiro/transacoes/[id]',
  '/login',
  '/notificacoes',
  '/orcamentos',
  '/orcamentos/[id]',
  '/plataforma',
  '/recuperar-senha',
  '/redefinir-senha',
  '/relatorios',
  '/vendas',
  '/vendas/[id]',
  '/verificar-email',
];
test('route-group migration preserves every original public page URL', () => {
  const routes = new Set(
    files
      .filter((file) => relative(file).startsWith('app/') && file.endsWith('/page.tsx'))
      .map(
        (file) =>
          relative(file)
            .slice(3)
            .replace(/\/\([^/]+\)/g, '')
            .replace(/\/page\.tsx$/, '') || '/',
      ),
  );
  for (const route of originalRoutes)
    assert.ok(routes.has(route), `Missing original route: ${route}`);
});
