import test from 'node:test';
import assert from 'node:assert/strict';
import { createModalStore } from '../src/components/ui/dialog/service/modal-store.ts';
import {
  encodeSelectValue,
  decodeSelectValue,
} from '../src/components/ui/select/utils/select-values.ts';
import { resolveControlledState } from '../src/components/ui/_shared/utils/resolve-controlled-state.ts';

test('valores controlados vazios, falsos e zero têm precedência', () => {
  for (const value of ['', false, 0])
    assert.equal(resolveControlledState(value, 'fallback'), value);
  assert.equal(resolveControlledState(undefined, 'fallback'), 'fallback');
});
test('select preserva opções vazias, acentos e prefixos do domínio', () => {
  for (const value of ['', 'option:BRL', 'Conta: São Paulo', '0'])
    assert.equal(decodeSelectValue(encodeSelectValue(value)), value);
  assert.notEqual(encodeSelectValue(''), '');
});
test('stores de modal isolam providers e resolvem cada resultado uma vez', async () => {
  const a = createModalStore(),
    b = createModalStore();
  const item = a.open({ title: 'Teste', content: null });
  assert.equal(b.getSnapshot().length, 0);
  let emissions = 0;
  const unsubscribe = a.subscribe(() => emissions++);
  item.close('resultado');
  item.close('duplicado');
  assert.equal(await item.onResult, 'resultado');
  assert.equal(emissions, 1);
  assert.equal(a.getSnapshot()[0].isOpen, false);
  unsubscribe();
});
test('saída antiga não remove um modal recém-aberto ou ainda ativo', async () => {
  const store = createModalStore();
  const old = store.open({ title: 'Antigo', content: null });
  old.close();
  const next = store.open({ title: 'Novo', content: null });
  store.remove(old.id);
  store.remove(next.id);
  assert.deepEqual(
    store.getSnapshot().map((item) => item.id),
    [next.id],
  );
  store.destroy();
  assert.equal(await next.onResult, undefined);
  assert.deepEqual(store.getSnapshot(), []);
});
test('closeAll não fecha modais abertos durante notificações de fechamento', async () => {
  const store = createModalStore();
  const old = store.open({ title: 'Antigo', content: null });
  let next;
  const stop = store.subscribe(() => {
    if (!next && !store.getSnapshot()[0].isOpen) {
      stop();
      next = store.open({ title: 'Novo', content: null });
    }
  });
  store.closeAll();
  assert.equal(await old.onResult, undefined);
  assert.equal(store.getSnapshot().find((item) => item.id === next.id).isOpen, true);
  store.destroy();
});

test('modal layers stay stable when an earlier dialog finishes exiting', () => {
  const store = createModalStore();
  const first = store.open({ title: 'First', content: null });
  const second = store.open({ title: 'Second', content: null });
  const originalLayer = store.getSnapshot().find((item) => item.id === second.id).layer;
  first.close();
  store.remove(first.id);
  assert.equal(store.getSnapshot()[0].layer, originalLayer);
  const third = store.open({ title: 'Third', content: null });
  assert.ok(store.getSnapshot().find((item) => item.id === third.id).layer > originalLayer);
  store.destroy();
});
