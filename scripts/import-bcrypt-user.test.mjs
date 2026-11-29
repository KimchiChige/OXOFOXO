import assert from 'node:assert/strict';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import { importUser, passwordHash } from './import-bcrypt-user.mjs';

const password = 'Тестовый-пароль-42';

test('bcrypt uses cost 12, verifies the password and generates independent salts', async () => {
  const first = (await passwordHash(password, password)).toString('utf8');
  const second = (await passwordHash(password, password)).toString('utf8');
  assert.equal(bcrypt.getRounds(first), 12);
  assert.notEqual(first, second);
  assert.equal(await bcrypt.compare(password, first), true);
  assert.equal(await bcrypt.compare(`${password}!`, first), false);
});

test('rejects short passwords, UTF-8 truncation and mismatched confirmation', async () => {
  await assert.rejects(passwordHash('short', 'short'), /12 символов/);
  await assert.rejects(passwordHash('я'.repeat(37), 'я'.repeat(37)), /72 байт/);
  await assert.rejects(passwordHash(password, `${password}!`), /не совпадают/);
});

test('refuses existing accounts and propagates Firebase lookup errors', async () => {
  const forbiddenImport = () => assert.fail('must not import');
  const email = 'test@example.com';
  await assert.rejects(importUser({ getUserByEmail: async () => ({}), importUsers: forbiddenImport }, email), /уже существует/);
  const denied = Object.assign(new Error('denied'), { code: 'auth/insufficient-permission' });
  await assert.rejects(importUser({ getUserByEmail: async () => { throw denied; }, importUsers: forbiddenImport }, email), { code: denied.code });
});

test('imports only a hash and reports per-user Firebase errors', async () => {
  const email = 'test@example.com';
  const hash = Buffer.from('test hash');
  const getUserByEmail = async () => { throw Object.assign(new Error(), { code: 'auth/user-not-found' }); };
  const uid = await importUser({
    getUserByEmail,
    async importUsers(records, options) {
      assert.deepEqual(records, [{ uid: records[0].uid, email, passwordHash: hash }]);
      assert.deepEqual(options, { hash: { algorithm: 'BCRYPT' } });
      return { successCount: 1, failureCount: 0, errors: [] };
    },
  }, email, hash);
  assert.match(uid, /^[\da-f-]{36}$/);
  await assert.rejects(importUser({
    getUserByEmail,
    importUsers: async () => ({ successCount: 0, failureCount: 1, errors: [{ error: { code: 'auth/invalid-password-hash' } }] }),
  }, email, hash), /invalid-password-hash/);
});
