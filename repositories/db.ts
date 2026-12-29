// Opens the database once and reuses it.
//   Online:           a real Postgres database, found through DATABASE_URL.
//   On your machine:  a small practice Postgres saved in the ".data" folder. Nothing to install.

import { schema } from "./schema";

type Database = { query<Row>(sql: string, values?: unknown[]): Promise<Row[]> };

/** The database isn't ready, and the message says what to do about it. */
export class DatabaseProblem extends Error {}

const saved = globalThis as unknown as { database?: Promise<Database> };

export function db(): Promise<Database> {
  saved.database ??= open().catch((error) => {
    saved.database = undefined; // try again on the next request
    throw error;
  });
  return saved.database;
}

function explain(error: { code?: string }): never {
  if (error.code === "23P01") {
    throw new DatabaseProblem("Two bookings already saved in your database overlap, so the one-chair rule can't start. Cancel one of them first (the guide shows how).");
  }
  throw error;
}

async function open(): Promise<Database> {
  if (process.env.DATABASE_URL) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
    pool.on("error", (error) => console.error("database connection closed:", error.message));
    await pool.query(schema).catch(explain);
    return { query: async (sql, values) => (await pool.query(sql, values)).rows };
  }

  // Online, never fall back to the practice database: it disappears with every new deploy,
  // and all the bookings would disappear with it.
  if (process.env.NODE_ENV === "production") {
    throw new DatabaseProblem("No database is connected yet. Add a Postgres database, put its address in DATABASE_URL, then deploy again.");
  }

  const { PGlite } = await import("@electric-sql/pglite");
  const lite = await PGlite.create(process.env.PRACTICE_DB ?? "./.data");
  await lite.exec(schema).catch(explain);
  return { query: async <Row>(sql: string, values?: unknown[]) => (await lite.query<Row>(sql, values)).rows };
}
