import test from 'node:test';
import assert from 'node:assert/strict';
import { api, workspaceHeaders, getScoped, scopedQueryKey } from '../src/api/index.ts';
import {
  createWorkspace,
  updateWorkspace,
  createInvitation,
  updateMembership,
} from '../src/modules/workspaces/services/workspaces.service.ts';
import { saveRecord } from '../src/modules/records/services/records.service.ts';
import {
  getPlatformResource,
  updatePlatformAccount,
  verifyPlatformDomain,
} from '../src/modules/platform/services/platform.service.ts';
import { changeWorkflowPublication } from '../src/modules/workflows/services/workflows.service.ts';

test('domain services preserve endpoints, methods, payloads and authorized scope headers', async () => {
  const captured = [];
  const original = api.defaults.adapter;
  api.defaults.adapter = async (config) => {
    captured.push(config);
    return { data: { id: 'response' }, status: 200, statusText: 'OK', headers: {}, config };
  };
  try {
    const headers = { ...workspaceHeaders('workspace-a'), 'Idempotency-Key': 'intent-one' };
    await createWorkspace({ legalName: 'Example' }, { headers });
    await updateWorkspace('workspace-a', { tradeName: 'Updated' }, { headers });
    await createInvitation(
      { workspaceId: 'workspace-a', role: 'VIEWER', email: 'test@example.test' },
      { headers },
    );
    await updateMembership('member-a', { role: 'FINANCE', status: 'ACTIVE' }, { headers });
    await saveRecord(
      'patch',
      '/transactions/record-a',
      { version: 4, description: 'Updated' },
      { headers },
    );
    await changeWorkflowPublication('flow-a', 'publish', {}, { headers });
    assert.deepEqual(
      captured.map((request) => [request.method, request.url]),
      [
        ['post', '/workspaces'],
        ['patch', '/workspaces/workspace-a'],
        ['post', '/invitations'],
        ['patch', '/memberships/member-a'],
        ['patch', '/transactions/record-a'],
        ['post', '/workflows/flow-a/publish'],
      ],
    );
    for (const request of captured) assert.equal(request.headers.get('X-Workspace-Id'), 'workspace-a');
    assert.equal(JSON.parse(captured[4].data).version, 4);
    assert.equal(captured[4].headers.get('Idempotency-Key'), 'intent-one');
  } finally {
    api.defaults.adapter = original;
  }
});
test('platform services preserve grants and cancellation without exposing global credentials', async () => {
  const original = api.defaults.adapter;
  const captured = [];
  api.defaults.adapter = async (config) => {
    captured.push(config);
    return { data: [], status: 200, statusText: 'OK', headers: {}, config };
  };
  try {
    const controller = new AbortController();
    const config = {
      headers: { 'X-Almach-Platform-Grant': 'test-grant' },
      signal: controller.signal,
    };
    await getPlatformResource('accounts', config);
    await updatePlatformAccount('account-a', { status: 'SUSPENDED' }, config);
    await verifyPlatformDomain('whitelabels/brand-a/domains', 'domain-a', {}, config);
    assert.deepEqual(
      captured.map((request) => request.url),
      [
        '/platform/accounts',
        '/platform/accounts/account-a',
        '/platform/whitelabels/brand-a/domains/domain-a/verify',
      ],
    );
    assert.equal(captured[0].signal, controller.signal);
    assert.equal(captured[0].headers.get('X-Almach-Platform-Grant'), 'test-grant');
    assert.equal(api.defaults.headers.common['X-Almach-Platform-Grant'], undefined);
  } finally {
    api.defaults.adapter = original;
  }
});
test('scoped reads bind a workspace per request and forward AbortSignal', async () => {
  const original = api.defaults.adapter;
  const requests = [];
  api.defaults.adapter = async (config) => {
    requests.push(config);
    return {
      data: { scope: config.headers.get('X-Workspace-Id') },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  };
  try {
    const signal = new AbortController().signal;
    const [a, b] = await Promise.all([
      getScoped('/dashboard/summary', 'a')({ signal }),
      getScoped('/dashboard/summary', 'b')({ signal }),
    ]);
    assert.equal(a.scope, 'a');
    assert.equal(b.scope, 'b');
    assert.equal(requests[0].signal, signal);
    assert.equal(api.defaults.headers.common['X-Workspace-Id'], undefined);
  } finally {
    api.defaults.adapter = original;
  }
});

test('private query keys separate identities and workspaces', () => {
  assert.notDeepEqual(
    scopedQueryKey('account', 'a', 'user', '/customers'),
    scopedQueryKey('account', 'b', 'user', '/customers'),
  );
  assert.notDeepEqual(
    scopedQueryKey('account', 'a', 'first', '/customers'),
    scopedQueryKey('account', 'a', 'second', '/customers'),
  );
});
