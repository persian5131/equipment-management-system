const requireLevel = (allowedLevels) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: '認証が必要です' });
    }

    const userLevel = req.user.level;

    if (!allowedLevels.includes(userLevel)) {
      return res.status(403).json({
        error: 'アクセス権限がありません',
        required: allowedLevels,
        current: userLevel,
      });
    }

    next();
  };
};

module.exports = { requireLevel };
