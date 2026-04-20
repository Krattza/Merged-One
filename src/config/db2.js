import sql from 'mssql/msnodesqlv8.js'

const config = {
    server: 'KRAZE\\SQLEXPRESS',
    database: 'factorysync',
    driver: 'msnodesqlv8',
    connectionString: 'DSN=abc;Trusted_Connection=Yes;',
    options: {
        trustedConnection: true
    }
}

let pool;

export const connectDB = async () => {
  if (!pool) {
    pool = sql.connect(config);
  }
  return pool;
};

export const getPool = async () => {
  if (!pool) {
    throw new Error("DB not initialized");
  }
  return await pool;
};