import { createRemoteJWKSet, jwtVerify } from "jose";

const JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);

// Убираем пробелы и кавычки, которые часто попадают в .env случайно
function clean(value: string | undefined): string {
  return (value ?? "").trim().replace(/^["']+|["']+$/g, "").trim();
}

// Возвращает email админа, если запрос от него, иначе null.
// Причина отказа пишется в терминал сервера (токен не логируется).
export async function verifyAdmin(request: Request): Promise<string | null> {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const projectId = clean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);

  if (!token) {
    console.error("[auth] нет заголовка Authorization с токеном");
    return null;
  }
  if (!projectId) {
    console.error("[auth] NEXT_PUBLIC_FIREBASE_PROJECT_ID пуст на сервере");
    return null;
  }

  const admins = clean(process.env.ADMIN_EMAILS)
    .split(/[,;\s]+/)
    .map((s) => clean(s).toLowerCase())
    .filter(Boolean);
  if (admins.length === 0) {
    console.error("[auth] ADMIN_EMAILS пуст на сервере");
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
    });

    const email =
      typeof payload.email === "string" ? payload.email.toLowerCase() : "";

    if (!email || !admins.includes(email)) {
      console.error(
        `[auth] email "${email}" не найден в ADMIN_EMAILS (${admins.join(", ")})`,
      );
      return null;
    }
    return email;
  } catch (e) {
    const err = e as { code?: string; message?: string };
    console.error(
      `[auth] токен не прошёл проверку: ${err.code ?? ""} ${err.message ?? e}`,
    );
    return null;
  }
}