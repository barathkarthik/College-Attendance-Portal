import { Pool, PoolClient, QueryResultRow } from 'pg';
import { config } from './index';

const pool = new Pool({
  connectionString: config.database.url,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('Unexpected database pool error:', err);
});

export const query = async <T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<T[]> => {
  const result = await pool.query<T>(text, params);
  return result.rows;
};

export const getClient = (): Promise<PoolClient> => pool.connect();

export const closePool = (): Promise<void> => pool.end();

export default pool;
