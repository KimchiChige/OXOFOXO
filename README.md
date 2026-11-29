This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Создание нового администратора с bcrypt

Сайт по-прежнему использует Firebase Authentication (Email/Password). Для **новой** учётной записи можно подготовить bcrypt-хеш локально и передать в Firebase только хеш:

1. В Firebase Console включите **Authentication → Sign-in method → Email/Password**, если этот способ входа ещё выключен.
2. Настройте [Application Default Credentials](https://firebase.google.com/docs/admin/setup#initialize_the_sdk_in_non-google_environments) для нужного проекта. Учётной записи, которой выполняется импорт, нужны разрешения Firebase Authentication на чтение и создание пользователей. Не кладите ключ сервисного аккаунта в репозиторий.
3. Из каталога сайта в интерактивном терминале выполните:

   ```sh
   npm ci
   npm run auth:import-bcrypt -- PROJECT_ID admin@example.com
   ```

   Введите пароль дважды в скрытом приглашении. Пароль не передаётся через аргументы команды, не записывается на диск и не хранится в Firestore. Требуется минимум 12 символов, максимум 72 байта UTF-8. Используется bcrypt с cost 12 и случайной солью.
4. Добавьте новый email в серверную переменную `ADMIN_EMAILS`, если администратору нужна загрузка изображений. Проверьте отдельно, что правила Firestore дают выданному UID права администратора согласно вашей текущей схеме доступа. Сам импорт правила и роли не меняет.

Не запускайте импорт параллельно с созданием того же email через консоль или другой скрипт: Firebase не гарантирует проверку уникальности email при [импорте пользователей](https://firebase.google.com/docs/auth/admin/import-users#bcrypt). Скрипт отказывается импортировать уже существующий email; не удаляйте действующие аккаунты ради повторного импорта. После первого успешного входа Firebase перехеширует пароль своим алгоритмом; bcrypt здесь применяется на этапе подготовки и импорта, а не для постоянного хранения. Для действующих пользователей ничего не меняется.

Локальная проверка: `npm run test:auth` (без подключения к Firebase).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
