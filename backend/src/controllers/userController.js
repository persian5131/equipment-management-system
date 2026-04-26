const bcrypt = require('bcrypt');
const pool = require('../config/database');

const BCRYPT_ROUNDS = 12;

const getUsers = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, username, level, is_active, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('getUsers error:', err);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
};

const getUserById = async (req, res) => {
  const { id } = req.params;

  if (req.user.level !== 2 && req.user.id !== parseInt(id)) {
    return res.status(403).json({ error: 'アクセス権限がありません' });
  }

  try {
    const result = await pool.query(
      'SELECT id, username, level, is_active, created_at FROM users WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'ユーザーが見つかりません' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('getUserById error:', err);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
};

const createUser = async (req, res) => {
  const { username, password, level } = req.body;

  if (!username || !password || !level) {
    return res.status(400).json({ error: 'username, password, level は必須です' });
  }

  if (![1, 2, 3].includes(level)) {
    return res.status(400).json({ error: 'level は 1, 2, 3 のいずれかです' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'パスワードは8文字以上にしてください' });
  }

  try {
    const exists = await pool.query('SELECT id FROM users WHERE username = $1', [username]);
    if (exists.rows.length > 0) {
      return res.status(409).json({ error: 'このユーザー名はすでに使用されています' });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const result = await pool.query(
      `INSERT INTO users (username, password_hash, level)
       VALUES ($1, $2, $3)
       RETURNING id, username, level, is_active, created_at`,
      [username, passwordHash, level]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('createUser error:', err);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
};

const updateUser = async (req, res) => {
  const { id } = req.params;
  const { level, is_active, password } = req.body;

  try {
    const existing = await pool.query('SELECT id FROM users WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'ユーザーが見つかりません' });
    }

    const updates = [];
    const values = [];
    let idx = 1;

    if (level !== undefined) {
      if (![1, 2, 3].includes(level)) {
        return res.status(400).json({ error: 'level は 1, 2, 3 のいずれかです' });
      }
      updates.push(`level = $${idx++}`);
      values.push(level);
    }

    if (is_active !== undefined) {
      updates.push(`is_active = $${idx++}`);
      values.push(is_active);
    }

    if (password !== undefined) {
      if (password.length < 8) {
        return res.status(400).json({ error: 'パスワードは8文字以上にしてください' });
      }
      const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
      updates.push(`password_hash = $${idx++}`);
      values.push(hash);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: '更新するフィールドがありません' });
    }

    values.push(id);
    const result = await pool.query(
      `UPDATE users SET ${updates.join(', ')}, updated_at = NOW()
       WHERE id = $${idx}
       RETURNING id, username, level, is_active, updated_at`,
      values
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('updateUser error:', err);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
};

const deleteUser = async (req, res) => {
  const { id } = req.params;

  if (req.user.id === parseInt(id)) {
    return res.status(400).json({ error: '自分自身を削除することはできません' });
  }

  try {
    const result = await pool.query(
      'DELETE FROM users WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'ユーザーが見つかりません' });
    }

    res.json({ message: 'ユーザーを削除しました' });
  } catch (err) {
    console.error('deleteUser error:', err);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
};

module.exports = { getUsers, getUserById, createUser, updateUser, deleteUser };
