// TEMP diagnostics: record server errors so they can be read from the admin health endpoint.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { logServerError } = await import("./lib/errlog");
  process.on("unhandledRejection", (e) => void logServerError("unhandledRejection", e));
  process.on("uncaughtException", (e) => void logServerError("uncaughtException", e));
}

export async function onRequestError(err: unknown, request: { path: string }) {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { logServerError } = await import("./lib/errlog");
  await logServerError(`request ${request.path}`, err);
}
