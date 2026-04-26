require('dotenv').config({ path: '../../.env' });
const bcrypt = require('bcrypt');
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function createAdmin() {
  const username = 'admin';
  const password = 'admin1234';
  const level = 2;

  const hash = await bcrypt.hash(password, 12);

  try {
    const result = await pool.query(
      `INSERT INTO users (username, password_hash, level)
       VALUES ($1, $2, $3)
       ON CONFLICT (username) DO NOTHING
       RETURNING id, username, level`,
      [username, hash, level]
    );

    if (result.rows.length > 0) {
      console.log('✅ 管理者ユーザー作成完了:', result.rows[0]);
      console.log('   username:', username);
      console.log('   password:', password);
      console.log('⚠️  初回ログイン後にパスワードを変更してください');
    } else {
      console.log('ℹ️  admin ユーザーはすでに存在します（スキップ）');
    }
  } catch (err) {
    console.error('エラー:', err.message);
  } finally {
    await pool.end();
  }
}

createAdmin();
