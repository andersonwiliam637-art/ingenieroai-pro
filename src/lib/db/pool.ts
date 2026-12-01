import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var ingenieroAiPool: Pool | undefined;
}

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Missing required environment variable: DATABASE_URL");
  return new Pool({
    connectionString,
    max: Number(process.env.PG_POOL_MAX ?? 10),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    application_name: "ingenieroai-platform",
    ssl: connectionString.includes("localhost") ? undefined : { rejectUnauthorized: true },
  });
}

let localPool: Pool | undefined;

function getPool(): Pool {
  if (globalThis.ingenieroAiPool) return globalThis.ingenieroAiPool;
  if (localPool) return localPool;

  const instance = createPool();
  localPool = instance;
  if (process.env.NODE_ENV !== "production") globalThis.ingenieroAiPool = instance;
  return instance;
}

// Defer pool creation until the first actual database operation. This keeps Vercel
// preview builds from requiring (or borrowing) the production DATABASE_URL just to
// import NextAuth route modules. Runtime database operations still fail closed
// when DATABASE_URL is missing.
export const pool: Pool = new Proxy({} as Pool, {
  get(_target, property) {
    const instance = getPool();
    const value = Reflect.get(instance, property, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
