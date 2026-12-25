/**
 * The PostgreSQL database. With DATABASE_URL set it is a real server (Azure). Without it, the same
 * PostgreSQL runs inside this program and keeps its files in `dataDir`: nothing to install.
 */
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';

const MIGRATIONS = new URL('./migrations/', import.meta.url);

/** `query(sql, params)` answers with the rows, `transaction(work)` runs all of `work` or nothing. */
export async function openDatabase({ url, dataDir }) {
  const db = url ? await connect(url) : await openLocal(dataDir);
  await migrate(db);
  return db;
}

async function connect(connectionString) {
  const { default: pg } = await import('pg');
  const pool = new pg.Pool({ connectionString, max: 10, connectionTimeoutMillis: 10_000 });
  // A connection that breaks while nobody uses it must not end the server.
  pool.on('error', (error) => console.error('Database connection lost:', error.message));
  const rows = (client) => async (sql, params) => (await client.query(sql, params)).rows;
  return {
    query: rows(pool),
    run: (sql) => pool.query(sql),
    async transaction(work) {
      const client = await pool.connect();
      try {
        await client.query('begin');
        const result = await work({ query: rows(client), run: (sql) => client.query(sql) });
        await client.query('commit');
        return result;
      } catch (error) {
        await client.query('rollback').catch(() => {});
        throw error;
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
}

async function openLocal(dataDir) {
  const { PGlite } = await import('@electric-sql/pglite');
  if (dataDir) mkdirSync(dataDir, { recursive: true });
  const lite = await PGlite.create(dataDir);
  const wrap = (client) => ({
    query: async (sql, params) => (await client.query(sql, params)).rows,
    run: (sql) => client.exec(sql),
  });
  return {
    ...wrap(lite),
    transaction: (work) => lite.transaction((client) => work(wrap(client))),
    close: () => lite.close(),
  };
}

/** Runs the files in `migrations` that this database has not seen, in the order of their names. */
async function migrate(db) {
  await db.run('create table if not exists migrations (name text primary key)');
  const done = new Set((await db.query('select name from migrations')).map(({ name }) => name));
  const files = readdirSync(MIGRATIONS).filter((name) => name.endsWith('.sql'));
  for (const name of files.sort().filter((file) => !done.has(file))) {
    await db.transaction(async (tx) => {
      await tx.run(readFileSync(new URL(name, MIGRATIONS), 'utf8'));
      await tx.query('insert into migrations (name) values ($1)', [name]);
    });
  }
}
