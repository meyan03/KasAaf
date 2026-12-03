import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/**
 * Base SQLite locale (module natif de Node.js ≥ 22.13, aucune dépendance compilée).
 * Expose la même interface que l'ancienne base Cloudflare D1
 * (prepare → bind → run/first, batch) afin de ne pas modifier les services métier.
 *
 * Emplacement : variable KASAAF_DB_PATH (défaut : ./data/kasaaf.sqlite).
 */
type Statement = {
  bind(...values: unknown[]): Statement;
  run(): Promise<unknown>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
};
export type KasaafDB = { prepare(sql: string): Statement; batch(statements: Statement[]): Promise<unknown> };

const globalForDb = globalThis as unknown as { kasaafDb?: KasaafDB };

type SqlValue = string | number | bigint | null | Uint8Array;

export function migrate(sqlite: DatabaseSync) {
  sqlite.exec("CREATE TABLE IF NOT EXISTS __migrations (name TEXT PRIMARY KEY, applied_at INTEGER NOT NULL)");
  const folder = resolve(process.cwd(), "drizzle");
  const files = readdirSync(folder).filter((f) => f.endsWith(".sql")).sort();
  const done = new Set((sqlite.prepare("SELECT name FROM __migrations").all() as { name: string }[]).map((r) => r.name));
  for (const file of files) {
    if (done.has(file)) continue;
    const sql = readFileSync(join(folder, file), "utf8").replaceAll("--> statement-breakpoint", "");
    sqlite.exec("BEGIN");
    try {
      sqlite.exec(sql);
      sqlite.prepare("INSERT INTO __migrations (name, applied_at) VALUES (?, ?)").run(file, Date.now());
      sqlite.exec("COMMIT");
    } catch (error) {
      sqlite.exec("ROLLBACK");
      throw error;
    }
  }
}

export function wrap(sqlite: DatabaseSync): KasaafDB {
  return {
    prepare(sql) {
      let values: SqlValue[] = [];
      const statement: Statement = {
        bind(...args) { values = args as SqlValue[]; return statement; },
        async run() { return sqlite.prepare(sql).run(...values); },
        async first<T>() { return (sqlite.prepare(sql).get(...values) as T | undefined) ?? null; },
      };
      return statement;
    },
    async batch(statements) {
      sqlite.exec("BEGIN");
      try {
        const results = [];
        for (const s of statements) results.push(await s.run());
        sqlite.exec("COMMIT");
        return results;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
  };
}

export function getDatabase(): KasaafDB | undefined {
  if (globalForDb.kasaafDb) return globalForDb.kasaafDb;
  try {
    const file = resolve(process.env.KASAAF_DB_PATH || "data/kasaaf.sqlite");
    mkdirSync(dirname(file), { recursive: true });
    const sqlite = new DatabaseSync(file);
    sqlite.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;");
    migrate(sqlite);
    globalForDb.kasaafDb = wrap(sqlite);
    return globalForDb.kasaafDb;
  } catch (error) {
    console.error("KasAaf: base de données indisponible", (error as Error).message);
    return undefined;
  }
}
