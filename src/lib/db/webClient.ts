import initSqlJs, { Database } from "sql.js";
import sqlWasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import { DbClient, DbRow } from "./client";

const DB_STORAGE_KEY = "gearmind_sqlite_db";

export class WebDbClient implements DbClient {
  private db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  static async init(): Promise<WebDbClient> {
    const SQL = await initSqlJs({
      locateFile: () => sqlWasmUrl,
    });

    const savedDb = localStorage.getItem(DB_STORAGE_KEY);
    let db: Database;

    if (savedDb) {
      try {
        const uInt8Array = new Uint8Array(JSON.parse(savedDb));
        db = new SQL.Database(uInt8Array);
      } catch {
        db = new SQL.Database();
      }
    } else {
      db = new SQL.Database();
    }

    return new WebDbClient(db);
  }

  private save(): void {
    const data = this.db.export();
    const arr = Array.from(data);
    try {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(arr));
    } catch (err) {
      throw new Error(`Database changes could not be saved: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  async query<T = DbRow>(sql: string, params: unknown[] = []): Promise<T[]> {
    const stmt = this.db.prepare(sql);
    stmt.bind(params as (string | number | Uint8Array | null)[]);

    const results: T[] = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject() as T);
    }
    stmt.free();
    return results;
  }

  async execute(sql: string, params: unknown[] = []): Promise<{ insertId?: number; rowsAffected: number }> {
    this.db.run(sql, params as (string | number | Uint8Array | null)[]);
    const rowsAffected = this.db.getRowsModified();
    this.save();
    return { rowsAffected };
  }
}
