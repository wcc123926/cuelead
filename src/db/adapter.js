import Database from '@tauri-apps/plugin-sql';

let db = null;
let initPromise = null;

async function init() {
  db = await Database.load('sqlite:cuelead.db');
  return db;
}

export async function getDb() {
  if (!initPromise) {
    initPromise = init();
  }
  return initPromise;
}

/**
 * Run a SELECT query. Returns an array of row objects.
 */
export async function select(sql, params = []) {
  const d = await getDb();
  return d.select(sql, params);
}

/**
 * Run an INSERT/UPDATE/DELETE query.
 * Returns { rowsAffected, lastInsertId }
 */
export async function execute(sql, params = []) {
  const d = await getDb();
  const result = await d.execute(sql, params);
  return {
    rowsAffected: result.rowsAffected,
    lastInsertId: result.lastInsertId,
  };
}
