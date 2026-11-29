import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { pathToFileURL } from 'node:url';
import { Writable } from 'node:stream';
import bcrypt from 'bcryptjs';
import { applicationDefault, deleteApp, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const BCRYPT_COST = 12;
class InputError extends Error {}

export async function passwordHash(password, confirmation) {
  if ([...password].length < 12 || bcrypt.truncates(password)) {
    throw new InputError('Пароль должен содержать не менее 12 символов и не более 72 байт UTF-8.');
  }
  if (password !== confirmation) {
    throw new InputError('Пароли не совпадают.');
  }
  return Buffer.from(await bcrypt.hash(password, BCRYPT_COST), 'utf8');
}

export async function importUser(auth, email, hash) {
  // importUsers не проверяет уникальность email. Не запускайте параллельно
  // с другим созданием/импортом аккаунта для этого адреса.
  try {
    await auth.getUserByEmail(email);
    throw new InputError('Аккаунт с таким email уже существует; он не изменён.');
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
  }

  const uid = randomUUID();
  const result = await auth.importUsers(
    [{ uid, email, passwordHash: hash }],
    { hash: { algorithm: 'BCRYPT' } },
  );
  if (result.successCount !== 1 || result.failureCount !== 0) {
    throw new InputError(result.errors[0]?.error.code ?? 'Firebase не подтвердил импорт.');
  }
  return uid;
}

async function promptForHash() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new InputError('Запустите команду в интерактивном терминале, без перенаправления.');
  }
  // Readline обрабатывает клавиши терминала, но никогда не выводит ввод.
  const output = new Writable({ write(_chunk, _encoding, callback) { callback(); } });
  const rl = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 });
  const controller = new AbortController();
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(300_000)]);
  rl.on('SIGINT', () => controller.abort());
  async function secret(label) {
    process.stdout.write(label);
    try {
      return await rl.question('', { signal });
    } finally {
      process.stdout.write('\n');
    }
  }
  try {
    const password = await secret('Пароль (скрыт): ');
    const confirmation = await secret('Повторите пароль: ');
    return await passwordHash(password, confirmation);
  } finally {
    rl.close();
  }
}

async function main() {
  const [projectId, rawEmail, ...extra] = process.argv.slice(2);
  const email = rawEmail?.trim().toLowerCase();
  if (!projectId || !/^[a-z][a-z0-9-]+[a-z0-9]$/.test(projectId) ||
      !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || extra.length) {
    throw new InputError('Использование: npm run auth:import-bcrypt -- <project-id> <email>');
  }

  console.log(`Проект Firebase: ${projectId}; аккаунт: ${email}`);
  const hash = await promptForHash();
  const app = initializeApp({ projectId, credential: applicationDefault() });
  try {
    const uid = await importUser(getAuth(app), email, hash);
    console.log(`Аккаунт импортирован. UID: ${uid}`);
  } finally {
    await deleteApp(app);
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch((error) => {
    // Не печатаем тело ответа SDK или стек: они могут содержать данные импорта.
    const code = typeof error.code === 'string' && /^[a-zA-Z0-9_/-]+$/.test(error.code)
      ? error.code : null;
    const message = error instanceof InputError ? error.message : 'Операция не выполнена.';
    console.error(code ? `Ошибка импорта: ${code}` : message);
    process.exitCode = 1;
  });
}
