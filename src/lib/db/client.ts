/**
 * Thin cross-platform SQLite abstraction.
 *
 * Web / Tauri / React Native all use different SQLite bindings. Rather than
 * importing a specific one into lib/db/*Repository.ts (which would break the
 * "swap the seam, not the app" rule from ARCHITECTURE.md §7), every platform
 * entrypoint registers its own implementation of DbClient at bootstrap time
 * via setDbClient(). Repositories only ever call getDbClient().
 *
 * Suggested concrete implementations (build one per target, wire it in main.tsx
 * or the platform-specific entry file — NOT in this file):
 *   - Web:      sql.js or wa-sqlite (WASM), persisted via OPFS/IndexedDB
 *   - Tauri:    @tauri-apps/plugin-sql
 *   - RN:       react-native-quick-sqlite or op-sqlite
 */
export interface DbRow {
  [key: string]: unknown;
}

export interface DbClient {
  query<T = DbRow>(sql: string, params?: unknown[]): Promise<T[]>;
  execute(sql: string, params?: unknown[]): Promise<{ insertId?: number; rowsAffected: number }>;
}

let client: DbClient | null = null;

export function setDbClient(impl: DbClient): void {
  client = impl;
}

export function getDbClient(): DbClient {
  if (!client) {
    throw new Error(
      "DbClient not initialized. Call setDbClient(...) once at app startup, before any store loads data."
    );
  }
  return client;
}
