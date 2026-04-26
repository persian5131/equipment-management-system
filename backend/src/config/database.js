const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// 起動時に接続確認
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ DB接続エラー:', err.message);
    return;
  }
  release();
  console.log('✅ PostgreSQL接続成功');
});

module.exports = pool;
