const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'ユーザー名とパスワードは必須です' });
  }

  try {
    const result = await pool.query(
      'SELECT id, username, password_hash, level, is_active FROM users WHERE username = $1',
      [username]
    );

    const user = result.rows[0];

    if (!user) {
      await bcrypt.compare(password, '$2b$10$dummyhashfortimingatack000000000000');
      return res.status(401).json({ error: 'ユーザー名またはパスワードが正しくありません' });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: 'このアカウントは無効です。管理者に連絡してください' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'ユーザー名またはパスワードが正しくありません' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, level: user.level },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        level: user.level,
      },
    });
  } catch (err) {
    console.error('login error:', err);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
};

const getMe = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, username, level, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ error: 'ユーザーが見つかりません' });
    }

    res.json(user);
  } catch (err) {
    console.error('getMe error:', err);
    res.status(500).json({ error: 'サーバーエラーが発生しました' });
  }
};

module.exports = { login, getMe };
