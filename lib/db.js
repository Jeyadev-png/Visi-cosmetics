import pg from "pg";

const cs = (process.env.DATABASE_URL || "").replace(/sslmode=(require|prefer|verify-ca)/, "sslmode=verify-full");

const pool = globalThis.pool ?? new pg.Pool({
  connectionString: cs,
  max: Number(process.env.DB_POOL || 10),
  connectionTimeoutMillis: 20000,
  idleTimeoutMillis: 10000,
  keepAlive: true,
  statement_timeout: 15000,
});
if (!globalThis.pool) pool.on("error", (e) => console.error("db pool:", e.message));
globalThis.pool = pool;

const connectFailed = (e) => /timeout exceeded when trying to connect/i.test(e.message);

export const q = async (text, params) => {
  try {
    return (await pool.query(text, params)).rows;
  } catch (e) {
    if (!connectFailed(e)) throw e;
    return (await pool.query(text, params)).rows;
  }
};

export async function tx(fn) {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const out = await fn(async (t, p) => (await client.query(t, p)).rows);
    await client.query("commit");
    return out;
  } catch (e) {
    await client.query("rollback").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}
